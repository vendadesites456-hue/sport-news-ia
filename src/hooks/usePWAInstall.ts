import { useEffect, useState } from 'react';
import { isNativeAndroidShell } from '../utils/apiClient.ts';
import {
  addMediaQueryListener,
  browserFeatures,
  safeMatchMedia,
} from '../utils/browserCompat.ts';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const standaloneMq = safeMatchMedia('(display-mode: standalone)');
    const computeStandalone = () => {
      const viaDisplayMode = Boolean(standaloneMq?.matches);
      const viaSafariStandalone =
        typeof window !== 'undefined' &&
        (window.navigator as unknown as { standalone?: boolean }).standalone === true;
      const viaTWA =
        typeof document !== 'undefined' &&
        document.referrer.includes('android-app://');
      return viaDisplayMode || viaSafariStandalone || viaTWA || isNativeAndroidShell();
    };

    setIsInstalled(computeStandalone());
    setIsIOS(browserFeatures.isIOSOrIPadOS());

    const removeMqListener = addMediaQueryListener(standaloneMq, (e) => {
      if (e.matches) setIsInstalled(true);
    });

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      removeMqListener();
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
        setDeferredPrompt(null);
        return true;
      }
      return false;
    } catch {
      setDeferredPrompt(null);
      return false;
    }
  };

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    install,
  };
}

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  return isOnline;
}
