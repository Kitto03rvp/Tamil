import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  onOpenGuide?: () => void;
}

export function PWAInstallButton({ compact = false, onOpenGuide }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--leaf-accent)] text-[var(--leaf-accent-ink)] font-semibold transition-colors hover:bg-[var(--leaf-accent-hover)] whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'min-h-[40px] px-3.5 text-sm' : 'min-h-[44px] px-5 text-sm'
        }`}
      >
        <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>செயலி நிறுவு</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--leaf-accent)] text-[var(--leaf-accent-ink)] font-semibold transition-colors hover:bg-[var(--leaf-accent-hover)] whitespace-nowrap shrink-0 cursor-pointer ${
            compact ? 'min-h-[40px] px-3.5 text-sm' : 'min-h-[44px] px-5 text-sm'
          }`}
        >
          <Share className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>iPhone நிறுவு</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="ios-install-title"
              className="w-full max-w-sm rounded-3xl bg-[var(--leaf-surface)] p-6 text-[var(--leaf-ink)] shadow-xl border border-[var(--leaf-line)]"
            >
              <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[var(--leaf-line)] sm:hidden" />
              <div className="flex items-start justify-between gap-3">
                <h3 id="ios-install-title" className="text-lg font-bold">
                  iPhone / iPad-இல் நிறுவ
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="மூடு"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[var(--leaf-muted)] hover:bg-[var(--leaf-surface-muted)] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <ol className="mt-4 space-y-2.5 text-sm leading-relaxed text-[var(--leaf-muted)] list-decimal list-inside">
                <li>
                  Safari கீழே உள்ள <strong className="text-[var(--leaf-ink)]">Share</strong> பொத்தானை அழுத்தவும்.
                </li>
                <li>
                  கீழே நகர்த்தி <strong className="text-[var(--leaf-ink)]">Add to Home Screen</strong> என்பதைத் தேர்ந்தெடுக்கவும்.
                </li>
                <li>
                  <strong className="text-[var(--leaf-ink)]">Add</strong> அழுத்தினால் முகப்புத் திரையில் செயலியாக சேர்க்கப்படும்.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 w-full min-h-[44px] rounded-xl bg-[var(--leaf-accent)] text-[var(--leaf-accent-ink)] text-sm font-semibold hover:bg-[var(--leaf-accent-hover)] transition-colors cursor-pointer"
              >
                சரி, புரிந்தது
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  if (onOpenGuide) {
    return (
      <button
        type="button"
        onClick={onOpenGuide}
        className={`inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--leaf-line)] bg-[var(--leaf-surface)] text-[var(--leaf-ink)] font-semibold transition-colors hover:bg-[var(--leaf-surface-muted)] whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'min-h-[40px] px-3.5 text-sm' : 'min-h-[44px] px-5 text-sm'
        }`}
      >
        <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>APK / நிறுவு</span>
      </button>
    );
  }

  return null;
}
