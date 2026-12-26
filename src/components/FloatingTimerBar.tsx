import { Bell, Pause, Play, X } from 'lucide-react';
import type { ActiveTimer } from '../types';
import { formatClock } from '../data/recipes';

interface FloatingTimerBarProps {
  timer: ActiveTimer;
  onOpenRecipe: (recipeId: number) => void;
  onTogglePause: (recipeId: number, stepIndex: number) => void;
  onDismiss: (recipeId: number, stepIndex: number) => void;
}

export function FloatingTimerBar({
  timer,
  onOpenRecipe,
  onTogglePause,
  onDismiss,
}: FloatingTimerBarProps) {
  return (
    <div className="fixed bottom-[76px] md:bottom-5 right-4 left-4 md:left-auto md:w-[340px] z-30">
      <div
        className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 shadow-lg backdrop-blur-md transition-colors ${
          timer.done
            ? 'border-[var(--leaf-chili)] bg-[var(--leaf-surface)] text-[var(--leaf-ink)]'
            : 'border-[var(--leaf-line)] bg-[var(--leaf-surface)]/95 text-[var(--leaf-ink)]'
        }`}
      >
        <button
          type="button"
          onClick={() => onOpenRecipe(timer.recipeId)}
          className="flex min-w-0 flex-1 items-center gap-2.5 text-left cursor-pointer"
        >
          {timer.done ? (
            <Bell className="h-4 w-4 shrink-0 text-[var(--leaf-chili)]" aria-hidden="true" />
          ) : (
            <span className="font-mono text-sm font-bold tabular-nums text-[var(--leaf-accent)] shrink-0">
              {formatClock(timer.remainingSeconds)}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold leading-tight">
              {timer.recipeName} · படி {timer.stepIndex + 1}
            </div>
            <div className="truncate text-xs text-[var(--leaf-muted)]">
              {timer.done ? 'நேரம் முடிந்தது! பதம் பாருங்கள்' : timer.running ? 'ஓடிக்கொண்டிருக்கிறது' : 'நிறுத்தப்பட்டது'}
            </div>
          </div>
        </button>

        <div className="flex items-center gap-1 shrink-0">
          {!timer.done && (
            <button
              type="button"
              onClick={() => onTogglePause(timer.recipeId, timer.stepIndex)}
              aria-label={timer.running ? 'நிறுத்து' : 'தொடர்'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[var(--leaf-ink)] hover:bg-[var(--leaf-surface-muted)] cursor-pointer"
            >
              {timer.running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
          )}
          <button
            type="button"
            onClick={() => onDismiss(timer.recipeId, timer.stepIndex)}
            aria-label="நீக்கு"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[var(--leaf-muted)] hover:bg-[var(--leaf-surface-muted)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
