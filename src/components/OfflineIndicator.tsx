import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 md:bottom-5 left-4 right-4 sm:right-auto z-40 inline-flex items-center gap-2.5 rounded-xl bg-[var(--leaf-ink)] px-4 py-2.5 text-sm font-medium text-[var(--leaf-bg)] shadow-lg"
    >
      <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>இணையம் இல்லை — அனைத்து சமையல் குறிப்புகளும் இயங்கும்</span>
    </div>
  );
}
