import type { SupportedLanguage } from '../shared/types.ts';
import { apiUrl } from './apiClient.ts';
import { fetchWithTimeout, safeStorage } from './browserCompat.ts';

export interface TranslatedText {
  title: string;
  summary: string;
}

const CACHE_STORAGE_KEY = 'arenapress_translations_cache_v1';
const MAX_LOCAL_CACHE_ENTRIES = 280;

export function getTranslationCacheKey(articleId: string, targetLang: SupportedLanguage): string {
  return `${articleId}:${targetLang}`;
}

export function loadCachedTranslations(): Record<string, TranslatedText> {
  try {
    const raw = safeStorage.getItem(CACHE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, TranslatedText>;
    if (!parsed || typeof parsed !== 'object') return {};
    const clean: Record<string, TranslatedText> = {};
    for (const [key, val] of Object.entries(parsed)) {
      if (val && typeof val.title === 'string' && typeof val.summary === 'string') {
        clean[key] = val;
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function saveCachedTranslations(cache: Record<string, TranslatedText>): void {
  try {
    const entries = Object.entries(cache);
    const trimmed =
      entries.length > MAX_LOCAL_CACHE_ENTRIES
        ? entries.slice(entries.length - MAX_LOCAL_CACHE_ENTRIES)
        : entries;
    const payload: Record<string, TranslatedText> = {};
    for (const [k, v] of trimmed) {
      payload[k] = v;
    }
    safeStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or restricted browser errors
  }
}

export async function requestBatchTranslation(
  targetLanguage: SupportedLanguage,
  items: Array<{ id: string; title: string; description: string }>
): Promise<Record<string, TranslatedText>> {
  if (items.length === 0) return {};
  try {
    const res = await fetchWithTimeout(
      apiUrl('/api/translate'),
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetLanguage,
          items: items.slice(0, 8),
        }),
      },
      15_000
    );
    if (!res.ok) return {};
    const data = (await res.json()) as {
      translations?: Record<string, TranslatedText>;
    };
    return data?.translations && typeof data.translations === 'object' ? data.translations : {};
  } catch {
    return {};
  }
}
