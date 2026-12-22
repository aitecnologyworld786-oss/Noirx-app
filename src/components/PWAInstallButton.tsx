import React, { useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={`flex items-center justify-center gap-2 rounded-lg bg-[#D4AF37] font-semibold text-[#070709] transition-colors hover:bg-[#F0D278] whitespace-nowrap shrink-0 ${
          compact ? 'min-h-[38px] px-3.5 py-1.5 text-xs' : 'min-h-[42px] px-4 py-2 text-xs'
        }`}
      >
        <Download className="h-3.5 w-3.5" />
        Install App
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-[#D4AF37]/40 bg-[#16161C] px-3 py-1.5 text-xs font-medium text-[#F0D278] transition-colors hover:bg-[#D4AF37]/10 whitespace-nowrap shrink-0"
        >
          <Smartphone className="h-3.5 w-3.5" />
          Install iOS
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
            <div className="w-full max-w-sm rounded-xl border border-[#26262F] bg-[#0F0F13] p-6 text-[#F4F3EF]">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-[#F0D278]">Install NOIRX on iPhone / iPad</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-[#A4A8B2] hover:bg-[#16161C] hover:text-white"
                  aria-label="Close guide"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <ol className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#C8CED6]">
                <li>1. Tap the <strong className="text-white">Share</strong> button in Safari.</li>
                <li>2. Scroll down and select <strong className="text-white">Add to Home Screen</strong>.</li>
                <li>3. Tap <strong className="text-white">Add</strong> to launch NOIRX fullscreen.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full min-h-[42px] rounded-lg bg-[#D4AF37] text-sm font-semibold text-[#070709] hover:bg-[#F0D278]"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineBanner: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 left-4 z-50 flex items-center gap-2 rounded-lg border border-amber-500/40 bg-[#1B1508] px-3.5 py-2 text-xs font-medium text-amber-200 shadow-lg lg:bottom-4">
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>Offline mode — Local editing active; AI features need internet.</span>
    </div>
  );
};
