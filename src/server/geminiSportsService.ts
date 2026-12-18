import { createHash } from 'crypto';
import { GoogleGenAI } from '@google/genai';
import { MODALITY_MAP, type NewsArticle } from '../shared/types.ts';

interface GroundedLaLigaDraft {
  title?: string;
  description?: string;
  url?: string;
  sourceName?: string;
  pubDate?: string;
  club?: string;
}

const keyCooldownUntil = new Map<string, number>();

function getCandidateKeys(): Array<{ label: string; key: string }> {
  const candidates: Array<{ label: string; key: string }> = [];
  const sportsKey = (process.env.SPORTS_GEMINI_API_KEY || '').trim();
  const defaultKey = (process.env.GEMINI_API_KEY || '').trim();

  if (sportsKey) {
    candidates.push({ label: 'SPORTS_GEMINI_API_KEY', key: sportsKey });
  }
  if (defaultKey && defaultKey !== sportsKey) {
    candidates.push({ label: 'GEMINI_API_KEY', key: defaultKey });
  }
  return candidates;
}

function parseJsonArrayFromOutput(text: string): GroundedLaLigaDraft[] {
  const cleaned = text
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim();

  const start = cleaned.indexOf('[');
  const end = cleaned.lastIndexOf(']');
  if (start === -1 || end === -1 || end <= start) {
    return [];
  }

  try {
    const parsed = JSON.parse(cleaned.slice(start, end + 1));
    return Array.isArray(parsed) ? (parsed as GroundedLaLigaDraft[]) : [];
  } catch {
    return [];
  }
}

export function isGeminiConfigured(): boolean {
  return getCandidateKeys().length > 0;
}

export async function fetchGroundedLaLigaNews(
  queryFocus = 'Real Madrid, FC Barcelona, Atlético de Madrid e La Liga'
): Promise<NewsArticle[]> {
  const candidates = getCandidateKeys();
  if (candidates.length === 0) return [];

  const now = Date.now();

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
        input:
          `Search Google for real sports news articles about ${queryFocus} (La Liga, Spain football, Real Madrid, Barça). ` +
          `Include both recent and notable recent-week/archived articles if needed so results are always rich and real. ` +
          `Respond ONLY with a JSON array of up to 6 objects, each with: ` +
          `"title" (headline in Portuguese), "description" (1-2 factual sentences in Portuguese), ` +
          `"url" (direct article URL from search), "sourceName" (publisher name), ` +
          `"pubDate" (ISO 8601 date string), "club" (e.g. "Real Madrid", "FC Barcelona", "La Liga").`,
        tools: [{ type: 'google_search' }],
        store: false,
      });

      const citations: Array<{ url: string; title?: string }> = [];
      for (const step of interaction.steps ?? []) {
        if (step.type === 'model_output') {
          for (const block of step.content ?? []) {
            if (block.type === 'text') {
              for (const ann of block.annotations ?? []) {
                if (ann.type === 'url_citation' && ann.url) {
                  citations.push({ url: ann.url, title: ann.title });
                }
              }
            }
          }
        }
      }

      const drafts = parseJsonArrayFromOutput(interaction.output_text || '');
      const results: NewsArticle[] = [];

      drafts.forEach((draft, idx) => {
        const title = (draft.title || '').trim();
        const citationUrl = citations[idx]?.url;
        const rawUrl = (draft.url || citationUrl || '').trim();
        if (!title || !rawUrl.startsWith('http')) return;

        const parsedDate = draft.pubDate ? Date.parse(draft.pubDate) : NaN;
        const pubDate = Number.isNaN(parsedDate)
          ? new Date().toISOString()
          : new Date(parsedDate).toISOString();

        const club = (draft.club || 'La Liga').trim();
        const rawHash = createHash('sha256').update(rawUrl).digest('hex').slice(0, 20);
        results.push({
          id: `gemini_laliga_${rawHash}`,
          title,
          description:
            (draft.description || '').trim() ||
            `Cobertura de ${club} na La Liga através da fonte ${draft.sourceName || 'Redação Desportiva'}.`,
          link: rawUrl,
          imageUrl: null,
          videoUrl: null,
          fallbackImage: MODALITY_MAP.futebol.fallbackImage,
          sourceName: (draft.sourceName || citations[idx]?.title || 'La Liga Press').trim(),
          sourceIcon: null,
          pubDate,
          language: 'pt',
          country: ['spain'],
          modality: 'futebol',
          competitionTag: 'La Liga',
          keywords: ['La Liga', club, 'Real Madrid', 'Barcelona'].filter(
            (v, i, a) => a.indexOf(v) === i
          ),
          relevanceScore: 96,
        });
      });

      // If model prose didn't parse as JSON but grounded url_citations exist, still return cited articles
      if (results.length === 0 && citations.length > 0) {
        for (const cit of citations.slice(0, 5)) {
          if (!cit.url.startsWith('http')) continue;
          const title = (cit.title || 'Atualidade La Liga · Real Madrid e Barcelona').trim();
          const citHash = createHash('sha256').update(cit.url).digest('hex').slice(0, 20);
          results.push({
            id: `gemini_cit_${citHash}`,
            title,
            description:
              'Notícia referenciada via Google Search Grounding sobre a atualidade de Real Madrid, Barcelona e La Liga.',
            link: cit.url,
            imageUrl: null,
            videoUrl: null,
            fallbackImage: MODALITY_MAP.futebol.fallbackImage,
            sourceName: (() => {
              try {
                return new URL(cit.url).hostname.replace(/^www\./, '');
              } catch {
                return 'La Liga';
              }
            })(),
            sourceIcon: null,
            pubDate: new Date().toISOString(),
            language: 'pt',
            country: ['spain'],
            modality: 'futebol',
            competitionTag: 'La Liga',
            keywords: ['La Liga', 'Real Madrid', 'Barcelona'],
            relevanceScore: 94,
          });
        }
      }

      if (results.length > 0) {
        return results;
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('429') || msg.toLowerCase().includes('quota') || msg.toLowerCase().includes('rate')) {
        // Cool down this key for 15 minutes so normal user traffic isn't slowed down
        keyCooldownUntil.set(candidate.label, Date.now() + 15 * 60 * 1000);
        console.warn(`[GeminiSportsService] Quota temporária em ${candidate.label}; aplicando fallback.`);
      } else {
        console.warn(`[GeminiSportsService] Falha em ${candidate.label}:`, msg.slice(0, 180));
      }
    }
  }

  return [];
}
