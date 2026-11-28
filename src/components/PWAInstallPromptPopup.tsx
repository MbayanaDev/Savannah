import React, { useEffect, useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useStore } from '../context/StoreContext';
import { useBodyScrollLock } from '../utils/scrollLock';
import savannahLogo from '../assets/images/savannah_logo.png';

const PROMPT_DELAY_MS = 60_000;
const SESSION_DISMISS_KEY = 'savannah_pwa_prompt_dismissed';

export const PWAInstallPromptPopup: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install, markAsInstalled } = usePWAInstall();
  const { showToast } = useStore();

  const [isVisible, setIsVisible] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [isDismissedThisSession, setIsDismissedThisSession] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.sessionStorage.getItem(SESSION_DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });

  useBodyScrollLock(showGuide);

  useEffect(() => {
    if (isInstalled || isDismissedThisSession) {
      setIsVisible(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setIsVisible(true);
    }, PROMPT_DELAY_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [isInstalled, isDismissedThisSession]);

  if (isInstalled) {
    return null;
  }

  const handleDismiss = () => {
    try {
      window.sessionStorage.setItem(SESSION_DISMISS_KEY, '1');
    } catch {
      // Ignore storage restrictions
    }
    setIsDismissedThisSession(true);
    setIsVisible(false);
    setShowGuide(false);
  };

  const handleAddClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        setIsVisible(false);
        showToast('Savannah Fresh added to your home screen!');
      }
      return;
    }

    setIsVisible(false);
    setShowGuide(true);
  };

  const handleConfirmAdded = () => {
    markAsInstalled();
    setShowGuide(false);
    setIsVisible(false);
    showToast('Savannah Fresh added to your home screen!');
  };

  return (
    <>
      {isVisible && !showGuide && (
        <div
          role="dialog"
          aria-label="Add Savannah Fresh to home screen"
          className="fixed bottom-[78px] md:bottom-5 left-1/2 -translate-x-1/2 md:left-auto md:right-5 md:translate-x-0 z-[45] w-[calc(100%-1.5rem)] max-w-sm animate-in slide-in-from-bottom-4 fade-in duration-300"
        >
          <div className="bg-white/95 backdrop-blur-md border border-stone-200/90 rounded-2xl shadow-[0_12px_36px_rgba(23,59,40,0.16)] p-3 flex items-center gap-3">
            <div className="h-10 px-1.5 rounded-xl border border-stone-200 bg-[#FBF9F5] flex items-center justify-center shrink-0">
              <img
                src={savannahLogo}
                alt="Savannah Fresh"
                className="h-7 w-auto max-w-[96px] object-contain"
              />
            </div>

            <div className="min-w-0 flex-1">
              <p className="font-display font-bold text-xs sm:text-[13px] text-stone-900 leading-tight truncate">
                Add Savannah Fresh to Home Screen
              </p>
              <p className="text-[11px] text-stone-500 leading-snug mt-0.5">
                Quick 1-tap access for faster fresh grocery orders.
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleAddClick}
                className="px-3 py-1.5 rounded-xl bg-[#173b28] hover:bg-[#122e20] active:scale-95 text-white text-xs font-semibold flex items-center gap-1 shadow-xs transition-all cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
              <button
                type="button"
                onClick={handleDismiss}
                className="w-7 h-7 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Dismiss home screen prompt"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {showGuide && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200 overscroll-contain">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl border border-stone-200 animate-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="h-11 px-2 rounded-xl border border-stone-200 bg-[#FBF9F5] flex items-center justify-center shadow-xs shrink-0">
                  <img
                    src={savannahLogo}
                    alt="Savannah Fresh"
                    className="h-8 w-auto max-w-[105px] object-contain"
                  />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-stone-900 font-display">
                    Add Savannah Fresh
                  </h3>
                  <p className="text-[11px] text-stone-500">
                    Add to your home screen for quick 1-tap access
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleDismiss}
                className="w-7 h-7 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5 text-xs text-stone-700 bg-stone-50 p-3.5 rounded-xl border border-stone-200/80">
              {isIOS ? (
                <>
                  <div className="flex items-center gap-2">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#173b28] text-white text-[10px] font-bold shrink-0">1</span>
                    <span>Tap the <strong className="text-stone-900">Share</strong> button <Share className="w-3.5 h-3.5 inline text-sky-600" /> in Safari&apos;s toolbar.</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#173b28] text-white text-[10px] font-bold shrink-0">2</span>
                    <span>Scroll down and tap <strong className="text-stone-900">Add to Home Screen</strong>.</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#173b28] text-white text-[10px] font-bold shrink-0">3</span>
                    <span>Tap <strong className="text-stone-900">Add</strong> in the top-right corner.</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-2">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#173b28] text-white text-[10px] font-bold shrink-0">1</span>
                    <span>Open your browser menu (<strong className="text-stone-900">⋮</strong> or <strong className="text-stone-900">Install</strong> icon in the address bar).</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#173b28] text-white text-[10px] font-bold shrink-0">2</span>
                    <span>Choose <strong className="text-stone-900">Add to Home Screen</strong> or <strong className="text-stone-900">Install Savannah Fresh</strong>.</span>
                  </div>
                </>
              )}
            </div>

            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={handleDismiss}
                className="flex-1 rounded-xl border border-stone-200 bg-white py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 transition-colors cursor-pointer"
              >
                Maybe later
              </button>
              <button
                type="button"
                onClick={handleConfirmAdded}
                className="flex-1 rounded-xl bg-[#173b28] py-2 text-xs font-semibold text-white hover:bg-[#122e20] transition-colors cursor-pointer"
              >
                I&apos;ve added it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
