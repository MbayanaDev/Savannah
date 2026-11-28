import { useCallback, useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const PWA_ADDED_STORAGE_KEY = 'savannah_pwa_added';
const PWA_INSTALLED_EVENT = 'savannah:pwa-installed';

function checkStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: window-controls-overlay)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

function readPersistedAdded(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(PWA_ADDED_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(() => checkStandaloneMode() || readPersistedAdded());
  const [isIOS, setIsIOS] = useState(false);

  const markAsInstalled = useCallback(() => {
    try {
      window.localStorage.setItem(PWA_ADDED_STORAGE_KEY, 'true');
    } catch {
      // Ignore storage restrictions
    }
    setIsInstalled(true);
    setDeferredPrompt(null);
    window.dispatchEvent(new Event(PWA_INSTALLED_EVENT));
  }, []);

  useEffect(() => {
    // Detect standalone mode or persisted home-screen installation
    if (checkStandaloneMode() || readPersistedAdded()) {
      try {
        window.localStorage.setItem(PWA_ADDED_STORAGE_KEY, 'true');
      } catch {
        // Ignore storage restrictions
      }
      setIsInstalled(true);
    }

    // Check Chromium getInstalledRelatedApps API if supported
    const nav = window.navigator as Navigator & {
      getInstalledRelatedApps?: () => Promise<Array<unknown>>;
    };
    if (typeof nav.getInstalledRelatedApps === 'function') {
      nav.getInstalledRelatedApps()
        .then((apps) => {
          if (Array.isArray(apps) && apps.length > 0) {
            markAsInstalled();
          }
        })
        .catch(() => {
          // Ignore unsupported origin/iframe errors
        });
    }

    // Detect iOS devices
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIOSDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIOSDevice);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      markAsInstalled();
    };

    const handleCustomInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    const standaloneQuery = window.matchMedia('(display-mode: standalone)');
    const handleDisplayModeChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        markAsInstalled();
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    window.addEventListener(PWA_INSTALLED_EVENT, handleCustomInstalled);
    standaloneQuery.addEventListener?.('change', handleDisplayModeChange);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener(PWA_INSTALLED_EVENT, handleCustomInstalled);
      standaloneQuery.removeEventListener?.('change', handleDisplayModeChange);
    };
  }, [markAsInstalled]);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      markAsInstalled();
      return true;
    }
    return false;
  };

  return {
    isInstallable: !!deferredPrompt,
    isInstalled,
    isIOS,
    install,
    markAsInstalled,
  };
}
