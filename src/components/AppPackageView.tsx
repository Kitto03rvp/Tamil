import { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileCode2,
  FolderArchive,
  Monitor,
  Moon,
  Smartphone,
  Sun,
  Trash2,
} from 'lucide-react';
import type { ThemeMode } from '../types';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { formatBytes } from '../utils/storage';
import {
  ANDROID_TREE_PREVIEW,
  downloadAndroidStudioZip,
} from '../utils/androidProjectGenerator';

interface AppPackageViewProps {
  themeMode: ThemeMode;
  onThemeChange: (mode: ThemeMode) => void;
  photoCount: number;
  photoBytes: number;
  onClearPhotos: () => void;
}

export function AppPackageView({
  themeMode,
  onThemeChange,
  photoCount,
  photoBytes,
  onClearPhotos,
}: AppPackageViewProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [confirmClear, setConfirmClear] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [zipping, setZipping] = useState(false);
  const [zipError, setZipError] = useState<string | null>(null);

  const handleDownloadAndroidZip = async () => {
    setZipping(true);
    setZipError(null);
    try {
      await downloadAndroidStudioZip();
    } catch {
      setZipError('ZIP உருவாக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.');
    } finally {
      setZipping(false);
    }
  };

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://your-app-url.example';
  const host = typeof window !== 'undefined' ? window.location.host : 'your-app-url.example';
  const bubblewrapCommand = `npx @bubblewrap/cli init --manifest=${origin}/manifest.webmanifest && npx @bubblewrap/cli build`;

  const downloadFile = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadTwaConfig = () => {
    const twaManifest = {
      packageId: 'in.tamilsamayal.app',
      host,
      name: 'தமிழ்நாடு சமையல்',
      launcherName: 'சமையல்',
      display: 'standalone',
      themeColor: '#1F6B3A',
      navigationColor: '#1F6B3A',
      backgroundColor: '#F3F7EE',
      enableNotifications: false,
      startUrl: '/',
      iconUrl: `${origin}/pwa-512x512.png`,
      maskableIconUrl: `${origin}/pwa-maskable-512x512.png`,
      splashScreenFadeOutDuration: 300,
      signingKey: {
        path: './android.keystore',
        alias: 'android',
      },
      appVersionName: '1.0.0',
      appVersionCode: 1,
      webManifestUrl: `${origin}/manifest.webmanifest`,
      fallbackType: 'customtabs',
      orientation: 'portrait',
    };
    downloadFile('twa-manifest.json', JSON.stringify(twaManifest, null, 2), 'application/json');
  };

  const handleCopyCommand = async () => {
    try {
      await navigator.clipboard.writeText(bubblewrapCommand);
      setCopiedCmd(true);
      window.setTimeout(() => setCopiedCmd(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleClearConfirmed = () => {
    onClearPhotos();
    setConfirmClear(false);
  };

  return (
    <div className="space-y-6 pb-10">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight text-[var(--leaf-ink)]">
          செயலி மற்றும் APK
        </h1>
        <p className="mt-1 text-sm text-[var(--leaf-muted)]">
          இணையம் இன்றியும் இயங்கும் வகையில் இந்தச் செயலியை உங்கள் போனில் நிறுவலாம் அல்லது Android APK ஆக உருவாக்கலாம்.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <section className="rounded-2xl border border-[var(--leaf-line)] bg-[var(--leaf-surface)] p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--leaf-surface-muted)] text-[var(--leaf-accent)]">
              <Smartphone className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-[var(--leaf-ink)]">போனில் நேரடியாக நிறுவ</h2>
              <p className="mt-0.5 text-sm text-[var(--leaf-muted)]">
                APK கோப்பு பதிவிறக்காமலேயே முழுத் திரை (Standalone) செயலியாக முகப்புத் திரையில் சேர்க்கலாம்.
              </p>
            </div>
          </div>

          <div className="mt-5">
            {isInstalled ? (
              <div className="rounded-xl bg-[var(--leaf-surface-muted)] px-4 py-3 text-sm font-semibold text-[var(--leaf-accent)]">
                இந்தச் செயலி ஏற்கனவே உங்கள் சாதனத்தில் நிறுவப்பட்டுள்ளது.
              </div>
            ) : isInstallable ? (
              <button
                type="button"
                onClick={install}
                className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[var(--leaf-accent)] px-6 text-sm font-bold text-[var(--leaf-accent-ink)] hover:bg-[var(--leaf-accent-hover)] transition-colors cursor-pointer"
              >
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>செயலியை இப்போது நிறுவு</span>
              </button>
            ) : isIOS ? (
              <ol className="space-y-2 text-sm text-[var(--leaf-muted)] list-decimal list-inside">
                <li>Safari கீழே உள்ள <strong className="text-[var(--leaf-ink)]">Share</strong> பொத்தானை அழுத்தவும்.</li>
                <li><strong className="text-[var(--leaf-ink)]">Add to Home Screen</strong> என்பதைத் தேர்ந்தெடுக்கவும்.</li>
                <li><strong className="text-[var(--leaf-ink)]">Add</strong> அழுத்தவும்.</li>
              </ol>
            ) : (
              <ol className="space-y-2 text-sm text-[var(--leaf-muted)] list-decimal list-inside">
                <li>Android Chrome உலாவியில் இந்தப் பக்கத்தைத் திறக்கவும்.</li>
                <li>மேலே வலதுபுறம் உள்ள <strong className="text-[var(--leaf-ink)]">⋮ (Menu)</strong> பொத்தானை அழுத்தவும்.</li>
                <li><strong className="text-[var(--leaf-ink)]">Add to Home screen / Install app</strong> என்பதைத் தேர்ந்தெடுக்கவும்.</li>
              </ol>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--leaf-line)] bg-[var(--leaf-surface)] p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--leaf-surface-muted)] text-[var(--leaf-accent)]">
              <FileCode2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-[var(--leaf-ink)]">Android APK உருவாக்கம்</h2>
              <p className="mt-0.5 text-sm text-[var(--leaf-muted)]">
                PWA manifest, offline service worker மற்றும் 192/512/maskable PNG icons அனைத்தும் தயாராக உள்ளன.
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-xl bg-[var(--leaf-bg)] border border-[var(--leaf-line)] p-3 font-mono text-xs text-[var(--leaf-ink)] break-all">
            {bubblewrapCommand}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleDownloadTwaConfig}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--leaf-accent)] px-4 text-sm font-semibold text-[var(--leaf-accent-ink)] hover:bg-[var(--leaf-accent-hover)] transition-colors cursor-pointer"
            >
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>twa-manifest.json</span>
            </button>
            <button
              type="button"
              onClick={handleCopyCommand}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--leaf-line)] bg-[var(--leaf-bg)] px-4 text-sm font-semibold text-[var(--leaf-ink)] hover:bg-[var(--leaf-surface-muted)] transition-colors cursor-pointer"
            >
              {copiedCmd ? (
                <Check className="h-4 w-4 text-[var(--leaf-accent)]" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{copiedCmd ? 'நகலெடுக்கப்பட்டது' : 'கட்டளை நகலெடு'}</span>
            </button>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-[var(--leaf-muted)]">
            குறிப்பு: <span className="font-semibold text-[var(--leaf-ink)]">pwabuilder.com</span> இணையதளத்தில் இந்தச் செயலியின் Shared URL-ஐ இட்டும் உடனடியாக signed Android APK / AAB கோப்பைப் பெறலாம்.
          </p>
        </section>

        <section className="lg:col-span-2 rounded-2xl border border-[var(--leaf-line)] bg-[var(--leaf-surface)] p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--leaf-surface-muted)] text-[var(--leaf-accent)]">
                <FolderArchive className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-[var(--leaf-ink)]">Android Studio Project (.zip)</h2>
                <p className="mt-0.5 text-sm text-[var(--leaf-muted)]">
                  Gradle build கோப்புகள், Kotlin WebView (<code className="font-mono text-xs text-[var(--leaf-ink)]">MainActivity.kt</code>), launcher icons மற்றும் offline <code className="font-mono text-xs text-[var(--leaf-ink)]">index.html</code> மூலக் குறியீடு அனைத்தும் கொண்ட முழுத் திட்டம்.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDownloadAndroidZip}
              disabled={zipping}
              className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--leaf-accent)] px-5 text-sm font-bold text-[var(--leaf-accent-ink)] hover:bg-[var(--leaf-accent-hover)] disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{zipping ? 'தயாராகிறது...' : 'Android Project பதிவிறக்கு'}</span>
            </button>
          </div>

          {zipError && (
            <p role="alert" className="mt-3 text-sm font-medium text-[var(--leaf-chili)]">
              {zipError}
            </p>
          )}

          <pre className="mt-4 overflow-x-auto rounded-xl border border-[var(--leaf-line)] bg-[var(--leaf-bg)] p-4 font-mono text-xs leading-relaxed text-[var(--leaf-ink)]">
            {ANDROID_TREE_PREVIEW}
          </pre>
        </section>

        <section className="rounded-2xl border border-[var(--leaf-line)] bg-[var(--leaf-surface)] p-5 sm:p-6">
          <h2 className="text-lg font-bold text-[var(--leaf-ink)]">திரை தோற்றம்</h2>
          <p className="mt-0.5 text-sm text-[var(--leaf-muted)]">
            வெளிச்சம் அல்லது இருள் நிறத்தைப் பொறுத்து மாற்றுங்கள்.
          </p>
          <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-xl bg-[var(--leaf-bg)] p-1 border border-[var(--leaf-line)]">
            {(
              [
                { id: 'system', label: 'அமைப்பு', icon: Monitor },
                { id: 'light', label: 'வெளிச்சம்', icon: Sun },
                { id: 'dark', label: 'இருள்', icon: Moon },
              ] as const
            ).map(({ id, label, icon: Icon }) => {
              const active = themeMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onThemeChange(id)}
                  aria-pressed={active}
                  className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg px-2 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[var(--leaf-surface)] text-[var(--leaf-accent)] shadow-sm'
                      : 'text-[var(--leaf-muted)] hover:text-[var(--leaf-ink)]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--leaf-line)] bg-[var(--leaf-surface)] p-5 sm:p-6">
          <h2 className="text-lg font-bold text-[var(--leaf-ink)]">சேமித்த படங்கள்</h2>
          <p className="mt-0.5 text-sm text-[var(--leaf-muted)] tabular-nums">
            {photoCount} படங்கள் · {formatBytes(photoBytes)} (சாதனத்தில் மட்டும் சேமிக்கப்படுகிறது)
          </p>

          <div className="mt-4">
            {photoCount === 0 ? (
              <p className="text-sm text-[var(--leaf-muted)]">
                இன்னும் எந்தப் படமும் சேர்க்கப்படவில்லை.
              </p>
            ) : !confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--leaf-line)] bg-[var(--leaf-bg)] px-4 text-sm font-semibold text-[var(--leaf-chili)] hover:bg-[var(--leaf-surface-muted)] transition-colors cursor-pointer"
              >
                <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>அனைத்து படங்களையும் நீக்கு</span>
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleClearConfirmed}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--leaf-chili)] px-4 text-sm font-semibold text-white cursor-pointer"
                >
                  <span>ஆம், நீக்கு</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--leaf-line)] bg-[var(--leaf-bg)] px-4 text-sm font-semibold text-[var(--leaf-ink)] cursor-pointer"
                >
                  <span>ரத்து செய்</span>
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
