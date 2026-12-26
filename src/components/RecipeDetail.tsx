import { useRef, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Camera,
  Check,
  Heart,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Share2,
  Timer,
  Trash2,
} from 'lucide-react';
import type { ActiveTimer, Recipe } from '../types';
import { formatClock, formatDuration, formatQty } from '../data/recipes';
import { compressImageFile, removePhoto, savePhoto } from '../utils/storage';

interface RecipeDetailProps {
  recipe: Recipe;
  servings: number;
  onServingsChange: (next: number) => void;
  dishPhoto: string | null;
  ingredientsPhoto: string | null;
  onPhotoChange: (key: string, dataUrl: string | null) => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  timers: Record<string, ActiveTimer>;
  onStartTimer: (recipe: Recipe, stepIndex: number) => void;
  onTogglePauseTimer: (recipeId: number, stepIndex: number) => void;
  onResetTimer: (recipeId: number, stepIndex: number) => void;
  onBack: () => void;
}

export function RecipeDetail({
  recipe,
  servings,
  onServingsChange,
  dishPhoto,
  ingredientsPhoto,
  onPhotoChange,
  isFavorite,
  onToggleFavorite,
  timers,
  onStartTimer,
  onTogglePauseTimer,
  onResetTimer,
  onBack,
}: RecipeDetailProps) {
  const dishInputRef = useRef<HTMLInputElement>(null);
  const ingInputRef = useRef<HTMLInputElement>(null);
  const [checkedIngredients, setCheckedIngredients] = useState<Record<number, boolean>>({});
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  const dishKey = `d${recipe.id}`;
  const ingKey = `i${recipe.id}`;

  const handleFileSelected = async (
    file: File | undefined,
    storageKey: string,
    inputEl: HTMLInputElement | null
  ) => {
    if (!file) return;
    setUploadError(null);
    try {
      const dataUrl = await compressImageFile(file, 800, 0.75);
      const ok = savePhoto(storageKey, dataUrl);
      if (!ok) {
        setUploadError('சேமிக்க இடம் இல்லை. பழைய படங்களை நீக்கிவிட்டு மீண்டும் முயற்சிக்கவும்.');
        return;
      }
      onPhotoChange(storageKey, dataUrl);
    } catch {
      setUploadError('படத்தை ஏற்ற முடியவில்லை. வேறு படத்தைத் தேர்ந்தெடுக்கவும்.');
    } finally {
      if (inputEl) inputEl.value = '';
    }
  };

  const handleRemovePhoto = (storageKey: string) => {
    removePhoto(storageKey);
    setUploadError(null);
    onPhotoChange(storageKey, null);
  };

  const toggleIngredient = (idx: number) => {
    setCheckedIngredients((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleShare = async () => {
    const ingLines = recipe.ingredients
      .map((item) => `• ${item.name} — ${formatQty((item.qty * servings) / recipe.basePeople)} ${item.unit}`.trim())
      .join('\n');
    const stepLines = recipe.steps
      .map((step, i) => `${i + 1}. ${step.text} (பதம்: ${step.doneness})`)
      .join('\n');
    const shareText = `${recipe.name} (${servings} பேருக்கு)\n\nபொருட்கள்:\n${ingLines}\n\nசெய்முறை:\n${stepLines}`;

    if (navigator.share) {
      try {
        await navigator.share({ title: recipe.name, text: shareText });
        return;
      } catch {
        // fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(shareText);
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  const checkedCount = Object.values(checkedIngredients).filter(Boolean).length;

  return (
    <article className="pb-12">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--leaf-line)] bg-[var(--leaf-surface)] px-4 text-sm font-semibold text-[var(--leaf-ink)] hover:bg-[var(--leaf-surface-muted)] transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>பின்செல்</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--leaf-line)] bg-[var(--leaf-surface)] px-3.5 text-sm font-medium text-[var(--leaf-ink)] hover:bg-[var(--leaf-surface-muted)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedShare ? (
              <Check className="h-4 w-4 text-[var(--leaf-accent)]" aria-hidden="true" />
            ) : (
              <Share2 className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{copiedShare ? 'நகலெடுக்கப்பட்டது' : 'பகிர்'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleFavorite}
            aria-label={isFavorite ? 'பிடித்தவற்றிலிருந்து நீக்கு' : 'பிடித்தவற்றில் சேர்'}
            aria-pressed={isFavorite}
            className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border transition-colors cursor-pointer ${
              isFavorite
                ? 'border-[var(--leaf-chili)] bg-[var(--leaf-chili)]/10 text-[var(--leaf-chili)]'
                : 'border-[var(--leaf-line)] bg-[var(--leaf-surface)] text-[var(--leaf-muted)] hover:text-[var(--leaf-ink)]'
            }`}
          >
            <Heart className={`h-5 w-5 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      <header className="mb-6">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[var(--leaf-muted)]">
          <span>{recipe.category}</span>
          <span aria-hidden="true">·</span>
          <span>{recipe.whenToEat}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{recipe.ingredients.length} பொருட்கள்</span>
        </div>
        <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--leaf-ink)] text-balance">
          {recipe.name}
        </h1>
      </header>

      <div className="mb-6">
        <div className="dish-hero-curve turmeric-canvas relative h-52 sm:h-64 w-full overflow-hidden border border-[var(--leaf-line)]">
          {dishPhoto ? (
            <img
              src={dishPhoto}
              alt={recipe.name}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-7xl sm:text-8xl select-none" aria-hidden="true">
              {recipe.emoji}
            </div>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input
            ref={dishInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFileSelected(e.target.files?.[0], dishKey, dishInputRef.current)}
          />
          <button
            type="button"
            onClick={() => dishInputRef.current?.click()}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[var(--leaf-line)] bg-[var(--leaf-surface)] px-3.5 text-sm font-medium text-[var(--leaf-ink)] hover:bg-[var(--leaf-surface-muted)] transition-colors cursor-pointer"
          >
            <Camera className="h-4 w-4 text-[var(--leaf-accent)]" aria-hidden="true" />
            <span>{dishPhoto ? 'உணவுப் படம் மாற்று' : 'உணவுப் படம் சேர்'}</span>
          </button>
          {dishPhoto && (
            <button
              type="button"
              onClick={() => handleRemovePhoto(dishKey)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--leaf-line)] bg-[var(--leaf-surface)] px-3 text-sm font-medium text-[var(--leaf-chili)] hover:bg-[var(--leaf-surface-muted)] transition-colors cursor-pointer"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>நீக்கு</span>
            </button>
          )}
        </div>

        {uploadError && (
          <p role="alert" className="mt-2 text-sm font-medium text-[var(--leaf-chili)]">
            {uploadError}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-8 items-start">
        <section
          aria-labelledby="ingredients-heading"
          className="lg:sticky lg:top-20 rounded-2xl border border-[var(--leaf-line)] bg-[var(--leaf-surface)] p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 id="ingredients-heading" className="text-xl font-bold text-[var(--leaf-ink)]">
                பொருட்கள்
              </h2>
              {checkedCount > 0 && (
                <p className="text-xs text-[var(--leaf-muted)] tabular-nums">
                  {checkedCount} / {recipe.ingredients.length} தயார்
                </p>
              )}
            </div>

            <div className="inline-flex items-center gap-1 rounded-xl border border-[var(--leaf-line)] bg-[var(--leaf-bg)] p-1">
              <button
                type="button"
                onClick={() => onServingsChange(Math.max(1, servings - 1))}
                disabled={servings <= 1}
                aria-label="குறை"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--leaf-surface)] text-[var(--leaf-ink)] disabled:opacity-40 hover:bg-[var(--leaf-surface-muted)] transition-colors cursor-pointer"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-[78px] text-center text-sm font-bold tabular-nums text-[var(--leaf-ink)] whitespace-nowrap px-1">
                {servings} பேருக்கு
              </span>
              <button
                type="button"
                onClick={() => onServingsChange(Math.min(20, servings + 1))}
                disabled={servings >= 20}
                aria-label="அதிகரி"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--leaf-surface)] text-[var(--leaf-ink)] disabled:opacity-40 hover:bg-[var(--leaf-surface-muted)] transition-colors cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mb-4">
            <div className="turmeric-canvas h-36 w-full overflow-hidden rounded-xl border border-[var(--leaf-line)]">
              {ingredientsPhoto ? (
                <img
                  src={ingredientsPhoto}
                  alt={`${recipe.name} பொருட்கள்`}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-5xl select-none" aria-hidden="true">
                  🧺
                </div>
              )}
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <input
                ref={ingInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileSelected(e.target.files?.[0], ingKey, ingInputRef.current)}
              />
              <button
                type="button"
                onClick={() => ingInputRef.current?.click()}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[var(--leaf-line)] bg-[var(--leaf-bg)] px-3 text-xs font-semibold text-[var(--leaf-ink)] hover:bg-[var(--leaf-surface-muted)] transition-colors cursor-pointer"
              >
                <Camera className="h-3.5 w-3.5 text-[var(--leaf-accent)]" aria-hidden="true" />
                <span>{ingredientsPhoto ? 'பொருட்கள் படம் மாற்று' : 'பொருட்களின் படம் சேர்'}</span>
              </button>
              {ingredientsPhoto && (
                <button
                  type="button"
                  onClick={() => handleRemovePhoto(ingKey)}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-[var(--leaf-line)] bg-[var(--leaf-bg)] px-2.5 text-xs font-semibold text-[var(--leaf-chili)] hover:bg-[var(--leaf-surface-muted)] transition-colors cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>நீக்கு</span>
                </button>
              )}
            </div>
          </div>

          <ul className="divide-y divide-[var(--leaf-line)]">
            {recipe.ingredients.map((item, idx) => {
              const checked = Boolean(checkedIngredients[idx]);
              const scaled = formatQty((item.qty * servings) / recipe.basePeople);
              return (
                <li key={idx}>
                  <button
                    type="button"
                    onClick={() => toggleIngredient(idx)}
                    aria-pressed={checked}
                    className="flex w-full min-h-[48px] items-center justify-between gap-3 py-2.5 text-left transition-opacity cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                          checked
                            ? 'border-[var(--leaf-accent)] bg-[var(--leaf-accent)] text-[var(--leaf-accent-ink)]'
                            : 'border-[var(--leaf-line)] bg-[var(--leaf-bg)]'
                        }`}
                      >
                        {checked && <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />}
                      </span>
                      <span
                        className={`text-[15px] leading-snug ${
                          checked ? 'line-through text-[var(--leaf-muted)]' : 'text-[var(--leaf-ink)]'
                        }`}
                      >
                        {item.name}
                      </span>
                    </span>
                    <span
                      className={`shrink-0 text-[15px] font-bold tabular-nums whitespace-nowrap ${
                        checked ? 'text-[var(--leaf-muted)]' : 'text-[var(--leaf-ink)]'
                      }`}
                    >
                      {scaled} {item.unit}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="steps-heading">
          <div className="mb-4">
            <h2 id="steps-heading" className="text-xl font-bold text-[var(--leaf-ink)]">
              செய்முறை
            </h2>
            <p className="mt-1 text-sm text-[var(--leaf-muted)]">
              நேரங்கள் தோராயமானவை. பாத்திரம், தீ, அளவைப் பொறுத்து மாறும்; பதத்தைப் பார்த்து இறக்கவும்.
            </p>
          </div>

          <ol className="space-y-4">
            {recipe.steps.map((step, idx) => {
              const timerKey = `${recipe.id}:${idx}`;
              const timer = timers[timerKey];
              const isRunning = Boolean(timer?.running);
              const isDone = Boolean(timer?.done);
              const isPaused = Boolean(timer && !timer.running && !timer.done);

              return (
                <li
                  key={idx}
                  className={`rounded-2xl border bg-[var(--leaf-surface)] p-5 transition-colors ${
                    isDone
                      ? 'border-[var(--leaf-chili)]'
                      : isRunning
                        ? 'border-[var(--leaf-accent)]'
                        : 'border-[var(--leaf-line)]'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--leaf-surface-muted)] text-sm font-bold tabular-nums text-[var(--leaf-accent)]">
                      {idx + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[16px] leading-relaxed text-[var(--leaf-ink)]">
                        {step.text}
                      </p>
                      <p className="mt-2.5 text-[15px] font-semibold text-[var(--leaf-chili)]">
                        பதம்: {step.doneness}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        {!timer && (
                          <button
                            type="button"
                            onClick={() => onStartTimer(recipe, idx)}
                            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--leaf-surface-muted)] px-4 text-sm font-semibold tabular-nums text-[var(--leaf-ink)] hover:bg-[var(--leaf-accent)] hover:text-[var(--leaf-accent-ink)] transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <Timer className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>{formatDuration(step.minutes)}</span>
                          </button>
                        )}

                        {isRunning && timer && (
                          <button
                            type="button"
                            onClick={() => onTogglePauseTimer(recipe.id, idx)}
                            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--leaf-accent)] px-4 text-sm font-bold tabular-nums text-[var(--leaf-accent-ink)] hover:bg-[var(--leaf-accent-hover)] transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <Pause className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>{formatClock(timer.remainingSeconds)} (நிறுத்து)</span>
                          </button>
                        )}

                        {isPaused && timer && (
                          <button
                            type="button"
                            onClick={() => onTogglePauseTimer(recipe.id, idx)}
                            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--leaf-accent)] bg-[var(--leaf-surface)] px-4 text-sm font-bold tabular-nums text-[var(--leaf-accent)] hover:bg-[var(--leaf-surface-muted)] transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>{formatClock(timer.remainingSeconds)} (தொடர்)</span>
                          </button>
                        )}

                        {isDone && (
                          <div className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--leaf-chili)]/10 px-4 text-sm font-bold text-[var(--leaf-chili)]">
                            <Bell className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>நேரம் முடிந்தது! பதம் பாருங்கள்</span>
                          </div>
                        )}

                        {timer && (
                          <button
                            type="button"
                            onClick={() => onResetTimer(recipe.id, idx)}
                            aria-label="மீட்டமை"
                            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--leaf-line)] bg-[var(--leaf-bg)] px-3 text-sm font-medium text-[var(--leaf-muted)] hover:text-[var(--leaf-ink)] transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>மீட்டமை</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    </article>
  );
}
