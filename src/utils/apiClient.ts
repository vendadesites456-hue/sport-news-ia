const API_BASE_STORAGE_KEY = 'sportsnewsia_backend_url_v1';
const DEFAULT_NATIVE_BACKEND_URL =
  'https://ais-pre-5zotepx4a4eg7ortljb5c4-839752327045.europe-west2.run.app';

export function isNativeAndroidShell(): boolean {
  if (typeof window === 'undefined') return false;
  const win = window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } };
  if (win.Capacitor?.isNativePlatform?.()) return true;
  return (
    window.location.protocol === 'capacitor:' ||
    (window.location.hostname === 'localhost' && window.location.port === '')
  );
}

export function getSavedBackendUrl(): string {
  try {
    return (localStorage.getItem(API_BASE_STORAGE_KEY) || '').trim().replace(/\/+$/, '');
  } catch {
    return '';
  }
}

export function setSavedBackendUrl(url: string): void {
  try {
    const cleaned = url.trim().replace(/\/+$/, '');
    if (cleaned) {
      localStorage.setItem(API_BASE_STORAGE_KEY, cleaned);
    } else {
      localStorage.removeItem(API_BASE_STORAGE_KEY);
    }
  } catch {
    // Ignore storage error
  }
}

export function getApiBaseUrl(): string {
  const saved = getSavedBackendUrl();
  if (saved) return saved;

  const envBase = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
  if (isNativeAndroidShell()) {
    return envBase || DEFAULT_NATIVE_BACKEND_URL;
  }

  return '';
}

export function apiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const base = getApiBaseUrl();
  return base ? `${base}${normalizedPath}` : normalizedPath;
}
