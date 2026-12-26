import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Heart,
  Search,
  Smartphone,
  X,
} from 'lucide-react';
import type { ActiveTimer, AppTab, Recipe } from './types';
import {
  ALL_CATEGORY,
  CATEGORIES,
  RECIPES,
  formatDuration,
  getTotalMinutes,
} from './data/recipes';
import {
  clearAllSavedPhotos,
  getFavorites,
  getPhoto,
  getSavedPhotoStats,
  saveFavorites,
} from './utils/storage';
import { playTimerChime } from './utils/sound';
import { useTheme } from './hooks/useTheme';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import { FloatingTimerBar } from './components/FloatingTimerBar';
import { RecipeDetail } from './components/RecipeDetail';
import { AppPackageView } from './components/AppPackageView';

export default function App() {
  const { themeMode, setThemeMode } = useTheme();
  const [activeTab, setActiveTab] = useState<AppTab>('recipes');
  const [selectedCategory, setSelectedCategory] = useState<string>(ALL_CATEGORY);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeRecipeId, setActiveRecipeId] = useState<number | null>(null);
  const [servingsByRecipe, setServingsByRecipe] = useState<Record<number, number>>({});
  const [favorites, setFavorites] = useState<number[]>(() => getFavorites());
  const [photos, setPhotos] = useState<Record<string, string | null>>(() => {
    const initial: Record<string, string | null> = {};
    for (const r of RECIPES) {
      initial[`d${r.id}`] = getPhoto(`d${r.id}`);
      initial[`i${r.id}`] = getPhoto(`i${r.id}`);
    }
    return initial;
  });
  const [timers, setTimers] = useState<Record<string, ActiveTimer>>({});

  useEffect(() => {
    const hasRunning = Object.values(timers).some((t) => t.running && !t.done);
    if (!hasRunning) return;

    const interval = window.setInterval(() => {
      let finishedAny = false;
      setTimers((prev) => {
        let changed = false;
        const next: Record<string, ActiveTimer> = {};
        const now = Date.now();
        for (const [key, timer] of Object.entries(prev)) {
          if (timer.running && !timer.done) {
            const remaining = Math.max(0, Math.round((timer.endsAt - now) / 1000));
            if (remaining === 0) {
              next[key] = { ...timer, remainingSeconds: 0, running: false, done: true };
              finishedAny = true;
              changed = true;
            } else if (remaining !== timer.remainingSeconds) {
              next[key] = { ...timer, remainingSeconds: remaining };
              changed = true;
            } else {
              next[key] = timer;
            }
          } else {
            next[key] = timer;
          }
        }
        return changed ? next : prev;
      });
      if (finishedAny) {
        playTimerChime();
      }
    }, 500);

    return () => window.clearInterval(interval);
  }, [timers]);

  const activeRecipe = useMemo(
    () => (activeRecipeId === null ? null : RECIPES.find((r) => r.id === activeRecipeId) ?? null),
    [activeRecipeId]
  );

  const filteredRecipes = useMemo(() => {
    const trimmed = searchQuery.trim().toLowerCase();
    return RECIPES.filter((recipe) => {
      if (activeTab === 'favorites' && !favorites.includes(recipe.id)) {
        return false;
      }
      if (activeTab === 'recipes' && selectedCategory !== ALL_CATEGORY && recipe.category !== selectedCategory) {
        return false;
      }
      if (!trimmed) return true;
      const haystack = [
        recipe.name,
        recipe.category,
        recipe.whenToEat,
        ...recipe.ingredients.map((i) => i.name),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(trimmed);
    });
  }, [activeTab, selectedCategory, searchQuery, favorites]);

  const photoStats = useMemo(() => getSavedPhotoStats(), [photos]);

  const handleOpenRecipe = (recipeId: number) => {
    setActiveRecipeId(recipeId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFavorite = (recipeId: number) => {
    setFavorites((prev) => {
      const next = prev.includes(recipeId) ? prev.filter((id) => id !== recipeId) : [...prev, recipeId];
      saveFavorites(next);
      return next;
    });
  };

  const handlePhotoChange = (key: string, dataUrl: string | null) => {
    setPhotos((prev) => ({ ...prev, [key]: dataUrl }));
  };

  const handleClearPhotos = () => {
    clearAllSavedPhotos();
    const cleared: Record<string, string | null> = {};
    for (const r of RECIPES) {
      cleared[`d${r.id}`] = null;
      cleared[`i${r.id}`] = null;
    }
    setPhotos(cleared);
  };

  const handleStartTimer = (recipe: Recipe, stepIndex: number) => {
    const step = recipe.steps[stepIndex];
    const totalSeconds = Math.max(1, Math.round(step.minutes * 60));
    const key = `${recipe.id}:${stepIndex}`;
    setTimers((prev) => ({
      ...prev,
      [key]: {
        recipeId: recipe.id,
        recipeName: recipe.name,
        stepIndex,
        totalSeconds,
        remainingSeconds: totalSeconds,
        endsAt: Date.now() + totalSeconds * 1000,
        running: true,
        done: false,
      },
    }));
  };

  const handleTogglePauseTimer = (recipeId: number, stepIndex: number) => {
    const key = `${recipeId}:${stepIndex}`;
    setTimers((prev) => {
      const current = prev[key];
      if (!current || current.done) return prev;
      if (current.running) {
        const remaining = Math.max(0, Math.round((current.endsAt - Date.now()) / 1000));
        return {
          ...prev,
          [key]: { ...current, running: false, remainingSeconds: remaining },
        };
      }
      return {
        ...prev,
        [key]: {
          ...current,
          running: true,
          endsAt: Date.now() + current.remainingSeconds * 1000,
        },
      };
    });
  };

  const handleResetTimer = (recipeId: number, stepIndex: number) => {
    const key = `${recipeId}:${stepIndex}`;
    setTimers((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const floatingTimer = useMemo(() => {
    const list = Object.values(timers);
    if (list.length === 0) return null;
    const onOtherRecipe = list.filter((t) => activeRecipeId === null || t.recipeId !== activeRecipeId);
    const pool = onOtherRecipe.length > 0 ? onOtherRecipe : [];
    if (pool.length === 0) return null;
    return pool.find((t) => t.done) ?? pool.find((t) => t.running) ?? pool[0];
  }, [timers, activeRecipeId]);

  const handleSwitchTab = (tab: AppTab) => {
    setActiveTab(tab);
    setActiveRecipeId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[var(--leaf-bg)] text-[var(--leaf-ink)] flex flex-col">
      <header className="sticky top-0 z-30 border-b border-[var(--leaf-line)] bg-[var(--leaf-surface)]/92 backdrop-blur-md pt-safe">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => handleSwitchTab('recipes')}
            className="text-lg sm:text-xl font-extrabold tracking-tight text-[var(--leaf-accent)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            தமிழ்நாடு சமையல்
          </button>

          <nav aria-label="முதன்மை வழிசெலுத்தல்" className="hidden md:flex items-center gap-6 text-sm font-semibold">
            <button
              type="button"
              onClick={() => handleSwitchTab('recipes')}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b-2 cursor-pointer ${
                activeTab === 'recipes' && activeRecipeId === null
                  ? 'border-[var(--leaf-accent)] text-[var(--leaf-ink)]'
                  : 'border-transparent text-[var(--leaf-muted)] hover:text-[var(--leaf-ink)]'
              }`}
            >
              சமையல்
            </button>
            <button
              type="button"
              onClick={() => handleSwitchTab('favorites')}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b-2 cursor-pointer ${
                activeTab === 'favorites' && activeRecipeId === null
                  ? 'border-[var(--leaf-accent)] text-[var(--leaf-ink)]'
                  : 'border-transparent text-[var(--leaf-muted)] hover:text-[var(--leaf-ink)]'
              }`}
            >
              பிடித்தவை ({favorites.length})
            </button>
            <button
              type="button"
              onClick={() => handleSwitchTab('app')}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b-2 cursor-pointer ${
                activeTab === 'app' && activeRecipeId === null
                  ? 'border-[var(--leaf-accent)] text-[var(--leaf-ink)]'
                  : 'border-transparent text-[var(--leaf-muted)] hover:text-[var(--leaf-ink)]'
              }`}
            >
              செயலி / APK
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <PWAInstallButton compact onOpenGuide={() => handleSwitchTab('app')} />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 pt-5 pb-24 md:pb-12">
        {activeRecipe ? (
          <RecipeDetail
            recipe={activeRecipe}
            servings={servingsByRecipe[activeRecipe.id] ?? activeRecipe.basePeople}
            onServingsChange={(next) =>
              setServingsByRecipe((prev) => ({ ...prev, [activeRecipe.id]: next }))
            }
            dishPhoto={photos[`d${activeRecipe.id}`] ?? null}
            ingredientsPhoto={photos[`i${activeRecipe.id}`] ?? null}
            onPhotoChange={handlePhotoChange}
            isFavorite={favorites.includes(activeRecipe.id)}
            onToggleFavorite={() => handleToggleFavorite(activeRecipe.id)}
            timers={timers}
            onStartTimer={handleStartTimer}
            onTogglePauseTimer={handleTogglePauseTimer}
            onResetTimer={handleResetTimer}
            onBack={() => {
              setActiveRecipeId(null);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : activeTab === 'app' ? (
          <AppPackageView
            themeMode={themeMode}
            onThemeChange={setThemeMode}
            photoCount={photoStats.count}
            photoBytes={photoStats.bytes}
            onClearPhotos={handleClearPhotos}
          />
        ) : (
          <div>
            <section className="mb-5">
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--leaf-ink)] text-balance">
                    {activeTab === 'favorites' ? 'பிடித்த உணவுகள்' : 'இன்று என்ன சமைக்கலாம்?'}
                  </h1>
                  <p className="mt-0.5 text-sm text-[var(--leaf-muted)] tabular-nums">
                    {activeTab === 'favorites'
                      ? `${favorites.length} சேமித்த குறிப்புகள்`
                      : `${RECIPES.length} தமிழ்நாடு பாரம்பரிய சமையல் குறிப்புகள்`}
                  </p>
                </div>

                <div className="relative w-full sm:w-80">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--leaf-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="உணவு அல்லது பொருள் தேடுக"
                    aria-label="உணவு அல்லது பொருள் தேடுக"
                    className="min-h-[44px] w-full rounded-xl border border-[var(--leaf-line)] bg-[var(--leaf-surface)] pl-10 pr-10 text-sm text-[var(--leaf-ink)] placeholder:text-[var(--leaf-muted)] focus:border-[var(--leaf-accent)] focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="தேடலை அழி"
                      className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--leaf-muted)] hover:bg-[var(--leaf-surface-muted)] cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              {activeTab === 'recipes' && (
                <div
                  role="tablist"
                  aria-label="உணவு வகைகள்"
                  className="mt-4 flex flex-wrap gap-2"
                >
                  {CATEGORIES.map((category) => {
                    const active = selectedCategory === category;
                    return (
                      <button
                        key={category}
                        role="tab"
                        aria-selected={active}
                        type="button"
                        onClick={() => setSelectedCategory(category)}
                        className={`min-h-[40px] rounded-xl border px-3.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'border-[var(--leaf-accent)] bg-[var(--leaf-accent)] text-[var(--leaf-accent-ink)]'
                            : 'border-[var(--leaf-line)] bg-[var(--leaf-surface)] text-[var(--leaf-ink)] hover:bg-[var(--leaf-surface-muted)]'
                        }`}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            {filteredRecipes.length === 0 ? (
              <div className="rounded-2xl border border-[var(--leaf-line)] bg-[var(--leaf-surface)] px-6 py-12 text-center">
                <p className="text-base font-semibold text-[var(--leaf-ink)]">
                  {activeTab === 'favorites' && favorites.length === 0
                    ? 'இன்னும் பிடித்த உணவுகள் எதுவும் சேர்க்கப்படவில்லை.'
                    : 'எதுவும் கிடைக்கவில்லை. வேறு சொல்லைத் தேடுங்கள்.'}
                </p>
                {activeTab === 'favorites' && favorites.length === 0 && (
                  <button
                    type="button"
                    onClick={() => handleSwitchTab('recipes')}
                    className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[var(--leaf-accent)] px-5 text-sm font-semibold text-[var(--leaf-accent-ink)] hover:bg-[var(--leaf-accent-hover)] transition-colors cursor-pointer"
                  >
                    சமையல் குறிப்புகளைப் பார்
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                {filteredRecipes.map((recipe) => {
                  const photo = photos[`d${recipe.id}`];
                  const isFav = favorites.includes(recipe.id);
                  const totalMins = getTotalMinutes(recipe);

                  return (
                    <div
                      key={recipe.id}
                      className="group relative flex flex-col overflow-hidden rounded-2xl border border-[var(--leaf-line)] bg-[var(--leaf-surface)] transition-transform duration-150 hover:-translate-y-0.5"
                    >
                      <button
                        type="button"
                        onClick={() => handleOpenRecipe(recipe.id)}
                        className="flex flex-1 flex-col text-left cursor-pointer"
                      >
                        <div className="turmeric-canvas relative h-28 sm:h-36 w-full overflow-hidden">
                          {photo ? (
                            <img
                              src={photo}
                              alt={recipe.name}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div
                              className="flex h-full w-full items-center justify-center text-5xl sm:text-6xl select-none"
                              aria-hidden="true"
                            >
                              {recipe.emoji}
                            </div>
                          )}
                        </div>
                        <div className="flex flex-1 flex-col justify-between p-3 sm:p-3.5">
                          <h2 className="text-[15px] sm:text-base font-bold leading-snug text-[var(--leaf-ink)] line-clamp-1">
                            {recipe.name}
                          </h2>
                          <p className="mt-1 text-xs text-[var(--leaf-muted)] leading-snug line-clamp-1">
                            {recipe.whenToEat} · {formatDuration(totalMins)}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleFavorite(recipe.id)}
                        aria-label={isFav ? `${recipe.name} நீக்கு` : `${recipe.name} பிடித்தவற்றில் சேர்`}
                        aria-pressed={isFav}
                        className="absolute right-2 top-2 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--leaf-surface)]/85 backdrop-blur-sm text-[var(--leaf-muted)] transition-colors hover:text-[var(--leaf-chili)] cursor-pointer"
                      >
                        <Heart
                          className={`h-4 w-4 ${isFav ? 'fill-[var(--leaf-chili)] text-[var(--leaf-chili)]' : ''}`}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {floatingTimer && (
        <FloatingTimerBar
          timer={floatingTimer}
          onOpenRecipe={handleOpenRecipe}
          onTogglePause={handleTogglePauseTimer}
          onDismiss={handleResetTimer}
        />
      )}

      <OfflineIndicator />

      <nav
        aria-label="கீழ் வழிசெலுத்தல்"
        className="fixed bottom-0 left-0 right-0 z-30 border-t border-[var(--leaf-line)] bg-[var(--leaf-surface)]/95 backdrop-blur-md md:hidden pb-safe"
      >
        <div className="grid grid-cols-3 h-14 items-center">
          <button
            type="button"
            onClick={() => handleSwitchTab('recipes')}
            className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer ${
              activeTab === 'recipes' && activeRecipeId === null
                ? 'text-[var(--leaf-accent)]'
                : 'text-[var(--leaf-muted)]'
            }`}
          >
            <BookOpen className="h-5 w-5" aria-hidden="true" />
            <span>சமையல்</span>
          </button>

          <button
            type="button"
            onClick={() => handleSwitchTab('favorites')}
            className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer ${
              activeTab === 'favorites' && activeRecipeId === null
                ? 'text-[var(--leaf-accent)]'
                : 'text-[var(--leaf-muted)]'
            }`}
          >
            <Heart
              className={`h-5 w-5 ${
                activeTab === 'favorites' && activeRecipeId === null ? 'fill-current' : ''
              }`}
              aria-hidden="true"
            />
            <span>பிடித்தவை</span>
          </button>

          <button
            type="button"
            onClick={() => handleSwitchTab('app')}
            className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer ${
              activeTab === 'app' && activeRecipeId === null
                ? 'text-[var(--leaf-accent)]'
                : 'text-[var(--leaf-muted)]'
            }`}
          >
            <Smartphone className="h-5 w-5" aria-hidden="true" />
            <span>செயலி</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
