import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import type { SupportedLanguage } from '../shared/types.ts';

export interface TranslationInputItem {
  id: string;
  title: string;
  description: string;
}

export interface TranslatedArticleText {
  title: string;
  summary: string;
}

const CACHE_FILE = path.resolve(process.cwd(), 'data', 'translations_cache.json');
const MAX_CACHE_ENTRIES = 3500;
const CHUNK_SIZE = 8;

const LANGUAGE_NAMES: Record<SupportedLanguage, string> = {
  pt: 'Portuguese',
  en: 'English',
  fr: 'French',
  es: 'Spanish',
};

const memoryCache = new Map<string, TranslatedArticleText>();
const keyCooldownUntil = new Map<string, number>();
const inFlightBatches = new Map<string, Promise<Record<string, TranslatedArticleText>>>();
let diskSaveTimer: ReturnType<typeof setTimeout> | null = null;

function loadCacheFromDisk(): void {
  try {
    if (!fs.existsSync(CACHE_FILE)) return;
    const raw = fs.readFileSync(CACHE_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Record<string, TranslatedArticleText>;
    if (!parsed || typeof parsed !== 'object') return;
    for (const [k, v] of Object.entries(parsed)) {
      if (v && typeof v.title === 'string' && typeof v.summary === 'string') {
        memoryCache.set(k, v);
      }
    }
  } catch {
    // Ignore corrupted or inaccessible cache
  }
}

function scheduleDiskSave(): void {
  if (diskSaveTimer) return;
  diskSaveTimer = setTimeout(() => {
    diskSaveTimer = null;
    try {
      const entries = Array.from(memoryCache.entries()).slice(-MAX_CACHE_ENTRIES);
      const obj: Record<string, TranslatedArticleText> = {};
      for (const [k, v] of entries) {
        obj[k] = v;
      }
      fs.mkdirSync(path.dirname(CACHE_FILE), { recursive: true });
      fs.writeFileSync(CACHE_FILE, JSON.stringify(obj), 'utf-8');
    } catch {
      // Ignore disk write failure
    }
  }, 1500);
}

loadCacheFromDisk();

function getCandidateKeys(): Array<{ label: string; key: string }> {
  const candidates: Array<{ label: string; key: string }> = [];
  const primaryKey = (process.env.GEMINI_API_KEY || '').trim();
  const sportsKey = (process.env.SPORTS_GEMINI_API_KEY || '').trim();

  if (primaryKey) {
    candidates.push({ label: 'GEMINI_API_KEY', key: primaryKey });
  }
  if (sportsKey && sportsKey !== primaryKey) {
    candidates.push({ label: 'SPORTS_GEMINI_API_KEY', key: sportsKey });
  }
  return candidates;
}

function cacheKey(id: string, targetLang: SupportedLanguage): string {
  return `${id}:${targetLang}`;
}

function parseJsonResponse(text: string): Array<{ id?: string; title?: string; summary?: string }> {
  const cleaned = text
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim();

  try {
    const parsed = JSON.parse(cleaned) as
      | { translations?: Array<{ id?: string; title?: string; summary?: string }> }
      | Array<{ id?: string; title?: string; summary?: string }>;
    if (Array.isArray(parsed)) return parsed;
    if (parsed && Array.isArray(parsed.translations)) return parsed.translations;
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        const sliced = JSON.parse(cleaned.slice(start, end + 1)) as {
          translations?: Array<{ id?: string; title?: string; summary?: string }>;
        };
        if (Array.isArray(sliced.translations)) return sliced.translations;
      } catch {
        return [];
      }
    }
  }
  return [];
}

async function translateChunkWithGemini(
  targetLanguage: SupportedLanguage,
  chunk: TranslationInputItem[]
): Promise<Record<string, TranslatedArticleText>> {
  const result: Record<string, TranslatedArticleText> = {};
  const candidates = getCandidateKeys();
  if (candidates.length === 0 || chunk.length === 0) return result;

  const now = Date.now();
  const allowedIds = new Set(chunk.map((item) => item.id));
  const payload = chunk.map((item) => ({
    id: item.id,
    title: item.title.slice(0, 320),
    summary: item.description.slice(0, 1400),
  }));

  for (const candidate of candidates) {
    const blockedUntil = keyCooldownUntil.get(candidate.label) || 0;
    if (now < blockedUntil) continue;

    try {
      const ai = new GoogleGenAI({
        apiKey: candidate.key,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const interaction = await ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        system_instruction:
          `You are a senior sports journalist and translator for ArenaPress. ` +
          `Translate each news item's "title" and "summary" accurately into ${LANGUAGE_NAMES[targetLanguage]} (${targetLanguage}). ` +
          `Preserve proper nouns of clubs, athletes, stadiums, competitions, and recognized sports acronyms ` +
          `(e.g., Real Madrid, FC Barcelona, Petro de Luanda, Girabola, La Liga, Champions League, NBA, ATP, WTA, UFC, CAF, UEFA, FIFA, F1, VAR, PALOP). ` +
          `Keep a crisp, faithful journalistic tone in ${LANGUAGE_NAMES[targetLanguage]} without adding or inventing facts.`,
        input: JSON.stringify({ items: payload }),
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              translations: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    title: { type: 'string' },
                    summary: { type: 'string' },
                  },
                  required: ['id', 'title', 'summary'],
                },
              },
            },
            required: ['translations'],
          },
        },
      });

      const rows = parseJsonResponse(interaction.output_text || '');
      let matchedCount = 0;

      for (const row of rows) {
        if (!row || typeof row.id !== 'string' || !allowedIds.has(row.id)) continue;
        const translatedTitle = typeof row.title === 'string' ? row.title.trim() : '';
        const translatedSummary = typeof row.summary === 'string' ? row.summary.trim() : '';
        if (!translatedTitle) continue;

        const original = chunk.find((c) => c.id === row.id);
        const entry: TranslatedArticleText = {
          title: translatedTitle,
          summary: translatedSummary || original?.description || '',
        };
        result[row.id] = entry;
        memoryCache.set(cacheKey(row.id, targetLanguage), entry);
        matchedCount += 1;
      }

      if (matchedCount > 0) {
        scheduleDiskSave();
        return result;
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (
        msg.includes('429') ||
        msg.toLowerCase().includes('quota') ||
        msg.toLowerCase().includes('rate')
      ) {
        keyCooldownUntil.set(candidate.label, Date.now() + 10 * 60 * 1000);
        console.warn(
          `[GeminiTranslateService] Quota temporária em ${candidate.label}; fallback silencioso.`
        );
      } else {
        console.warn(`[GeminiTranslateService] Erro em ${candidate.label}:`, msg.slice(0, 180));
      }
    }
  }

  return result;
}

export async function translateArticlesBatch(
  targetLanguage: SupportedLanguage,
  items: TranslationInputItem[]
): Promise<Record<string, TranslatedArticleText>> {
  const result: Record<string, TranslatedArticleText> = {};
  const missing: TranslationInputItem[] = [];
  const seen = new Set<string>();

  for (const item of items.slice(0, 16)) {
    if (!item.id || seen.has(item.id)) continue;
    seen.add(item.id);
    const key = cacheKey(item.id, targetLanguage);
    const cached = memoryCache.get(key);
    if (cached) {
      result[item.id] = cached;
    } else {
      missing.push(item);
    }
  }

  if (missing.length === 0) {
    return result;
  }

  const chunks: TranslationInputItem[][] = [];
  for (let i = 0; i < missing.length; i += CHUNK_SIZE) {
    chunks.push(missing.slice(i, i + CHUNK_SIZE));
  }

  const chunkResults = await Promise.all(
    chunks.map((chunk) => {
      const flightKey = `${targetLanguage}:${chunk
        .map((c) => c.id)
        .sort()
        .join(',')}`;
      const existing = inFlightBatches.get(flightKey);
      if (existing) return existing;

      const promise = translateChunkWithGemini(targetLanguage, chunk).finally(() => {
        inFlightBatches.delete(flightKey);
      });
      inFlightBatches.set(flightKey, promise);
      return promise;
    })
  );

  for (const partial of chunkResults) {
    Object.assign(result, partial);
  }

  return result;
}
