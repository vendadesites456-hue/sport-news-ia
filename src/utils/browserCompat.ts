/**
 * Cross-browser compatibility utilities, feature detection, and lightweight polyfills
 * targeting Chrome, Edge, Firefox, Opera, Safari (macOS/iOS), Samsung Internet, and Android WebView.
 */

const memoryStorage = new Map<string, string>();

export function installLightweightPolyfills(): void {
  if (typeof Array.prototype.at !== 'function') {
    Object.defineProperty(Array.prototype, 'at', {
      value: function at<T>(this: T[], n: number): T | undefined {
        const len = this.length;
        let idx = Math.trunc(n) || 0;
        if (idx < 0) idx += len;
        if (idx < 0 || idx >= len) return undefined;
        return this[idx];
      },
      writable: true,
      configurable: true,
    });
  }

  if (typeof String.prototype.replaceAll !== 'function') {
    Object.defineProperty(String.prototype, 'replaceAll', {
      value: function replaceAll(
        this: string,
        searchValue: string | RegExp,
        replaceValue: string | ((substring: string, ...args: unknown[]) => string)
      ): string {
        if (searchValue instanceof RegExp) {
          if (!searchValue.global) {
            throw new TypeError('String.prototype.replaceAll called with a non-global RegExp');
          }
          return this.replace(searchValue, replaceValue as string);
        }
        return this.split(searchValue).join(String(replaceValue));
      },
      writable: true,
      configurable: true,
    });
  }

  if (typeof (Object as unknown as { hasOwn?: unknown }).hasOwn !== 'function') {
    Object.defineProperty(Object, 'hasOwn', {
      value: (obj: object, prop: PropertyKey): boolean =>
        Object.prototype.hasOwnProperty.call(obj, prop),
      writable: true,
      configurable: true,
    });
  }
}

export const safeStorage = {
  getItem(key: string): string | null {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const val = window.localStorage.getItem(key);
        if (val !== null) return val;
      }
    } catch {
      // Blocked in Safari Private / Firefox strict tracking protection / sandboxed WebView
    }
    return memoryStorage.has(key) ? (memoryStorage.get(key) ?? null) : null;
  },

  setItem(key: string, value: string): void {
    memoryStorage.set(key, value);
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, value);
      }
    } catch {
      // Ignore QuotaExceededError / SecurityError and retain in memoryStorage
    }
  },

  removeItem(key: string): void {
    memoryStorage.delete(key);
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(key);
      }
    } catch {
      // Ignore storage access restriction
    }
  },
};

/**
 * Safari/WebKit returns NaN for space-separated timestamps like "2026-12-18 14:30:00".
 * Normalizes them to ISO-8601 before calling Date.parse.
 */
export function safeDateParse(rawDate: string | undefined | null): number {
  if (!rawDate || typeof rawDate !== 'string') return NaN;
  const trimmed = rawDate.trim();
  if (!trimmed) return NaN;

  let normalized = trimmed;
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?(\.\d+)?$/.test(trimmed)) {
    normalized = `${trimmed.replace(' ', 'T')}Z`;
  } else if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?([+-]\d{2}:?\d{2}|Z)$/.test(trimmed)) {
    normalized = trimmed.replace(' ', 'T');
  }

  const ts = Date.parse(normalized);
  if (!Number.isNaN(ts)) return ts;

  const fallbackTs = Date.parse(trimmed);
  return Number.isNaN(fallbackTs) ? NaN : fallbackTs;
}

export function safeScrollToTop(): void {
  if (typeof window === 'undefined') return;
  try {
    const supportsSmooth =
      typeof document !== 'undefined' &&
      'scrollBehavior' in document.documentElement.style;
    if (supportsSmooth) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.scrollTo(0, 0);
    }
  } catch {
    try {
      window.scrollTo(0, 0);
    } catch {
      // Ignore restricted window environments
    }
  }
}

export function safeMatchMedia(query: string): MediaQueryList | null {
  try {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      return window.matchMedia(query);
    }
  } catch {
    // Ignore unsupported query syntax
  }
  return null;
}

export function addMediaQueryListener(
  mq: MediaQueryList | null,
  handler: (e: MediaQueryListEvent) => void
): () => void {
  if (!mq) return () => undefined;
  try {
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', handler);
      return () => mq.removeEventListener('change', handler);
    }
    // Safari < 14 legacy API
    const legacyMq = mq as unknown as {
      addListener?: (cb: (e: MediaQueryListEvent) => void) => void;
      removeListener?: (cb: (e: MediaQueryListEvent) => void) => void;
    };
    if (typeof legacyMq.addListener === 'function') {
      legacyMq.addListener(handler);
      return () => legacyMq.removeListener?.(handler);
    }
  } catch {
    // Ignore
  }
  return () => undefined;
}

export async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === 'function' &&
      (typeof window === 'undefined' || window.isSecureContext !== false)
    ) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below for Safari/Firefox/WebView restrictions
  }

  try {
    if (typeof document === 'undefined' || !document.body) return false;
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.top = '0';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);
    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

export async function fetchWithTimeout(
  input: RequestInfo | URL,
  init: RequestInit = {},
  timeoutMs = 12_000
): Promise<Response> {
  if (typeof AbortController === 'undefined') {
    return fetch(input, init);
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, {
      ...init,
      signal: init.signal || controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

export const browserFeatures = {
  hasServiceWorker(): boolean {
    return (
      typeof window !== 'undefined' &&
      typeof navigator !== 'undefined' &&
      'serviceWorker' in navigator &&
      window.location.protocol !== 'capacitor:' &&
      (window.isSecureContext !== false || window.location.hostname === 'localhost')
    );
  },
  hasNotifications(): boolean {
    return typeof window !== 'undefined' && typeof Notification !== 'undefined';
  },
  hasEventSource(): boolean {
    return typeof window !== 'undefined' && typeof EventSource !== 'undefined';
  },
  hasWebShare(): boolean {
    return (
      typeof navigator !== 'undefined' &&
      typeof (navigator as unknown as { share?: unknown }).share === 'function'
    );
  },
  isIOSOrIPadOS(): boolean {
    if (typeof navigator === 'undefined') return false;
    const ua = (navigator.userAgent || '').toLowerCase();
    const isAppleMobile = /iphone|ipad|ipod/.test(ua);
    const isModernIPad =
      ua.includes('macintosh') &&
      typeof navigator.maxTouchPoints === 'number' &&
      navigator.maxTouchPoints > 1;
    return isAppleMobile || isModernIPad;
  },
};
