import {
  MODALITY_MAP,
  type AdMobConfigStatus,
  type ModalityId,
  type NewsArticle,
  type SortMode,
  type SupportedLanguage,
} from '../shared/types.ts';

interface RawNewsDataItem {
  article_id?: string;
  title?: string;
  description?: string | null;
  link?: string;
  image_url?: string | null;
  video_url?: string | null;
  source_name?: string;
  source_id?: string;
  source_icon?: string | null;
  pubDate?: string;
  language?: string;
  country?: string[] | null;
  keywords?: string[] | null;
  category?: string[] | null;
  ai_tag?: string[] | null;
}

interface RawNewsDataResponse {
  status?: string;
  results?: RawNewsDataItem[];
  message?: string;
}

interface QueryBucket {
  key: string;
  modalityHint?: ModalityId;
  q?: string;
  qInTitle?: string;
  language: string;
  category?: string;
  country?: string;
  videoOnly?: boolean;
}

// Every q / qInTitle string is <= 95 chars to comply with NewsData.io free-tier limits.
const QUERY_BUCKETS: QueryBucket[] = [
  {
    key: 'futebol_euro_pt',
    modalityHint: 'futebol',
    q: 'futebol OR "champions league" OR "premier league" OR benfica OR sporting OR flamengo',
    language: 'pt',
    category: 'sports',
  },
  {
    key: 'futebol_euro_en',
    modalityHint: 'futebol',
    qInTitle: '"champions league" OR "premier league" OR "la liga" OR "serie a" OR bundesliga',
    language: 'en,es,fr',
    category: 'sports',
  },
  {
    key: 'futebol_palop',
    modalityHint: 'futebol',
    q: 'angola OR palop OR girabola OR "petro de luanda" OR mocambique OR "cabo verde"',
    language: 'pt,en,fr',
  },
  {
    key: 'basquetebol_global',
    modalityHint: 'basquetebol',
    qInTitle: 'nba OR wnba OR basquetebol OR basketball OR euroleague OR baloncesto',
    language: 'pt,en,es,fr',
    category: 'sports',
  },
  {
    key: 'tenis_global',
    modalityHint: 'tenis',
    qInTitle: 'atp OR wta OR tennis OR tenis OR wimbledon OR "grand slam" OR "roland garros"',
    language: 'pt,en,es,fr',
    category: 'sports',
  },
  {
    key: 'andebol_global',
    modalityHint: 'andebol',
    qInTitle: 'andebol OR handball OR balonmano OR "ehf champions"',
    language: 'pt,en,es,fr',
  },
  {
    key: 'voleibol_atletismo',
    modalityHint: 'voleibol',
    qInTitle: 'voleibol OR volleyball OR atletismo OR athletics OR marathon OR "diamond league"',
    language: 'pt,en,es,fr',
    category: 'sports',
  },
  {
    key: 'f1_combate',
    modalityHint: 'formula1',
    qInTitle: '"formula 1" OR "f1" OR ufc OR mma OR boxing OR boxe',
    language: 'pt,en,es,fr',
    category: 'sports',
  },
  {
    key: 'rugby_basebol_outros',
    modalityHint: 'rugby',
    qInTitle: 'rugby OR mlb OR baseball OR basebol OR cycling OR ciclismo',
    language: 'pt,en,es,fr',
    category: 'sports',
  },
  {
    key: 'sports_video',
    q: 'football OR nba OR tennis OR handball OR "formula 1" OR ufc',
    language: 'pt,en,es,fr',
    category: 'sports',
    videoOnly: true,
  },
];

const BLOCKED_NOISE_PATTERNS = [
  'casino',
  'cassino',
  'betting withdrawal',
  'slot machine',
  'tigrinho',
  'crypto airdrop',
  'property awards',
  'mortgage',
];

function normalizeLanguage(rawLang?: string): SupportedLanguage {
  const lower = (rawLang || '').toLowerCase();
  if (lower.startsWith('portug') || lower === 'pt') return 'pt';
  if (lower.startsWith('fren') || lower === 'fr') return 'fr';
  if (lower.startsWith('span') || lower === 'es') return 'es';
  return 'en';
}

function isRelevantSportsArticle(item: RawNewsDataItem): boolean {
  const title = (item.title || '').trim();
  if (!title || !item.link) return false;
  const combined = `${title} ${item.description || ''}`.toLowerCase();
  for (const blocked of BLOCKED_NOISE_PATTERNS) {
    if (combined.includes(blocked)) return false;
  }
  return true;
}

function classifyArticle(
  title: string,
  description: string,
  keywords: string[],
  bucket?: QueryBucket
): { modality: ModalityId; competitionTag: string; relevanceScore: number } {
  const text = `${title} ${description} ${keywords.join(' ')}`.toLowerCase();

  // Handball / Andebol
  if (/(andebol|handball|balonmano|\behf\b|\bihf\b)/i.test(text)) {
    const comp = /\behf\b/i.test(text)
      ? 'EHF Champions League'
      : /(mundial|world)/i.test(text)
        ? 'Mundial de Andebol'
        : /(europeu|euro)/i.test(text)
          ? 'Europeu de Andebol'
          : 'Andebol Internacional';
    return { modality: 'andebol', competitionTag: comp, relevanceScore: 88 };
  }

  // Tennis / Ténis
  if (/(\batp\b|\bwta\b|wimbledon|roland garros|us open|australian open|grand slam|tenis|ténis|tennis|alcaraz|sinner|djokovic|swiatek|sabalenka)/i.test(text)) {
    const comp = /grand slam|wimbledon|roland garros|us open|australian open/i.test(text)
      ? 'Grand Slam'
      : /\bwta\b/i.test(text)
        ? 'WTA Tour'
        : /\batp\b/i.test(text)
          ? 'ATP Tour'
          : 'Circuito de Ténis';
    return { modality: 'tenis', competitionTag: comp, relevanceScore: 90 };
  }

  // Basketball / Basquetebol
  if (/(\bnba\b|\bwnba\b|euroleague|euroliga|basquetebol|basketball|baloncesto|basket-ball|\bfiba\b|lakers|celtics|warriors)/i.test(text)) {
    const comp = /\bwnba\b/i.test(text)
      ? 'WNBA'
      : /\bnba\b/i.test(text)
        ? 'NBA'
        : /euroleague|euroliga/i.test(text)
          ? 'Euroliga'
          : 'Basquetebol Internacional';
    return { modality: 'basquetebol', competitionTag: comp, relevanceScore: 92 };
  }

  // Formula 1
  if (/(formula 1|\bf1\b|grand prix|grande prémio|grande premio|verstappen|ferrari|mercedes f1|mclaren)/i.test(text)) {
    return { modality: 'formula1', competitionTag: 'Fórmula 1', relevanceScore: 85 };
  }

  // MMA
  if (/(\bufc\b|\bmma\b|\bpfl\b|bellator|octógono|octagon)/i.test(text)) {
    const comp = /\bufc\b/i.test(text) ? 'UFC' : 'MMA Internacional';
    return { modality: 'mma', competitionTag: comp, relevanceScore: 82 };
  }

  // Boxing / Boxe
  if (/(\bboxing\b|\bboxe\b|\bboxeo\b|\bwbc\b|\bwba\b|\bwbo\b|\bibf\b|heavyweight|peso pesado)/i.test(text)) {
    return { modality: 'boxe', competitionTag: 'Boxe Mundial', relevanceScore: 80 };
  }

  // Volleyball / Voleibol
  if (/(voleibol|volleyball|volley-ball|vnl|liga das nações)/i.test(text)) {
    return { modality: 'voleibol', competitionTag: 'Voleibol Internacional', relevanceScore: 78 };
  }

  // Athletics / Atletismo
  if (/(atletismo|athletics|athlétisme|diamond league|maratona|marathon|100m|world athletics)/i.test(text)) {
    return { modality: 'atletismo', competitionTag: 'Atletismo Mundial', relevanceScore: 78 };
  }

  // Rugby
  if (/(rugby|six nations|seis nações|top 14)/i.test(text)) {
    return { modality: 'rugby', competitionTag: 'Rugby Internacional', relevanceScore: 76 };
  }

  // Baseball / Basebol
  if (/(\bmlb\b|baseball|basebol|béisbol|world series)/i.test(text)) {
    return { modality: 'basebol', competitionTag: 'MLB / Basebol', relevanceScore: 75 };
  }

  // American football goes to Outros Desportos (keep Futebol strictly association football)
  if (/(\bnfl\b|super bowl|touchdown|quarterback|high school football|college football|ncaa football)/i.test(text)) {
    return { modality: 'outros', competitionTag: 'Futebol Americano', relevanceScore: 70 };
  }

  // Association Football / Futebol
  if (
    /(futebol|fútbol|soccer|champions league|premier league|la liga|serie a|bundesliga|ligue 1|girabola|palop|angola|caf|fifa|world cup|mundial|transfer|transferência|benfica|sporting|porto|real madrid|barcelona|arsenal|liverpool|manchester|chelsea|psg|bayern|flamengo|palmeiras|petro de luanda)/i.test(
      text
    )
  ) {
    const comp = /(angola|palop|girabola|petro de luanda|1º de agosto)/i.test(text)
      ? 'Angola & PALOP'
      : /champions league/i.test(text)
        ? 'UEFA Champions League'
        : /premier league/i.test(text)
          ? 'Premier League'
          : /la liga/i.test(text)
            ? 'La Liga'
            : /serie a/i.test(text)
              ? 'Serie A'
              : /bundesliga/i.test(text)
                ? 'Bundesliga'
                : /ligue 1/i.test(text)
                  ? 'Ligue 1'
                  : /(world cup|mundial|fifa|seleção)/i.test(text)
                    ? 'Mundial & Seleções'
                    : /(transfer|transferência|mercado)/i.test(text)
                      ? 'Mercado & Transferências'
                      : 'Futebol Internacional';
    return { modality: 'futebol', competitionTag: comp, relevanceScore: 95 };
  }

  if (bucket?.modalityHint) {
    return {
      modality: bucket.modalityHint,
      competitionTag: MODALITY_MAP[bucket.modalityHint].label.pt,
      relevanceScore: 72,
    };
  }

  return { modality: 'outros', competitionTag: 'Desporto Internacional', relevanceScore: 65 };
}

function normalizePubDate(raw?: string): string {
  if (!raw) return new Date().toISOString();
  const isoCandidate = raw.includes('T') ? raw : `${raw.replace(' ', 'T')}Z`;
  const parsed = Date.parse(isoCandidate);
  if (Number.isNaN(parsed)) return new Date().toISOString();
  return new Date(parsed).toISOString();
}

function cleanDescription(rawDesc: string | null | undefined, title: string): string {
  if (!rawDesc) return 'Acompanhe os detalhes completos desta notícia na publicação original.';
  const trimmed = rawDesc.replace(/\s+/g, ' ').trim();
  if (!trimmed || trimmed === title) {
    return 'Leia a cobertura completa e os factos detalhados na fonte jornalística original.';
  }
  return trimmed.length > 260 ? `${trimmed.slice(0, 257).trim()}...` : trimmed;
}

class SportsNewsEngine {
  private articlesById = new Map<string, NewsArticle>();
  private seenTitles = new Set<string>();
  private bucketLastFetched = new Map<string, number>();
  private searchLastFetched = new Map<string, number>();
  private roundRobinIndex = 0;
  private lastUpdatedAt = new Date().toISOString();
  private lastRateLimitAt = 0;
  private listeners = new Set<(newArticles: NewsArticle[]) => void>();
  private bootstrapPromise: Promise<void> | null = null;
  private pollTimer: ReturnType<typeof setInterval> | null = null;

  public subscribe(listener: (newArticles: NewsArticle[]) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public startBackgroundPolling(): void {
    if (this.pollTimer) return;
    // Staggered live polling every 4 minutes to keep sports news current within API quota.
    this.pollTimer = setInterval(() => {
      const bucket = QUERY_BUCKETS[this.roundRobinIndex % QUERY_BUCKETS.length];
      this.roundRobinIndex += 1;
      void this.fetchBucket(bucket);
    }, 4 * 60 * 1000);
  }

  public async ensureBootstrapped(): Promise<void> {
    if (this.articlesById.size > 0) return;
    if (!this.bootstrapPromise) {
      this.bootstrapPromise = (async () => {
        const priorityKeys = [
          'futebol_euro_pt',
          'futebol_euro_en',
          'basquetebol_global',
          'tenis_global',
          'andebol_global',
          'sports_video',
        ];
        const buckets = QUERY_BUCKETS.filter((b) => priorityKeys.includes(b.key));
        await Promise.all(buckets.map((b) => this.fetchBucket(b)));
      })().finally(() => {
        this.bootstrapPromise = null;
      });
    }
    await this.bootstrapPromise;
  }

  public async ensureModalityPopulated(modality?: string): Promise<void> {
    await this.ensureBootstrapped();
    if (!modality || modality === 'all') return;

    const existingCount = Array.from(this.articlesById.values()).filter(
      (a) => a.modality === modality
    ).length;

    if (existingCount >= 3) return;

    const matchingBuckets = QUERY_BUCKETS.filter((b) => b.modalityHint === modality);
    if (matchingBuckets.length > 0) {
      await Promise.all(matchingBuckets.map((b) => this.fetchBucket(b)));
    }
  }

  public async ensureVideoPopulated(): Promise<void> {
    await this.ensureBootstrapped();
    const videoCount = Array.from(this.articlesById.values()).filter((a) => Boolean(a.videoUrl)).length;
    if (videoCount >= 4) return;
    const videoBuckets = QUERY_BUCKETS.filter((b) => b.videoOnly);
    await Promise.all(videoBuckets.map((b) => this.fetchBucket(b)));
  }

  public async ensureSearchPopulated(searchTerm: string): Promise<void> {
    const cleaned = searchTerm.trim().toLowerCase();
    if (cleaned.length < 3 || cleaned.length > 75) return;

    const localHits = this.getArticles({ search: cleaned }).articles.length;
    if (localHits >= 3) return;

    const last = this.searchLastFetched.get(cleaned) || 0;
    if (Date.now() - last < 120_000) return;
    this.searchLastFetched.set(cleaned, Date.now());

    await this.fetchBucket(
      {
        key: `search_${cleaned}`,
        q: cleaned,
        language: 'pt,en,fr,es',
        category: 'sports',
      },
      true
    );
  }

  public async refreshNow(modality?: string): Promise<{ added: NewsArticle[]; rateLimited: boolean }> {
    const now = Date.now();
    if (now - this.lastRateLimitAt < 60_000) {
      return { added: [], rateLimited: true };
    }

    let bucket: QueryBucket;
    if (modality && modality !== 'all') {
      bucket =
        QUERY_BUCKETS.find((b) => b.modalityHint === modality) ||
        QUERY_BUCKETS[this.roundRobinIndex % QUERY_BUCKETS.length];
    } else {
      bucket = QUERY_BUCKETS[this.roundRobinIndex % QUERY_BUCKETS.length];
      this.roundRobinIndex += 1;
    }

    const lastFetch = this.bucketLastFetched.get(bucket.key) || 0;
    if (now - lastFetch < 20_000) {
      bucket = QUERY_BUCKETS[(this.roundRobinIndex + 1) % QUERY_BUCKETS.length];
      this.roundRobinIndex += 1;
    }

    const added = await this.fetchBucket(bucket, true);
    return {
      added,
      rateLimited: Date.now() - this.lastRateLimitAt < 5_000,
    };
  }

  public getArticles(filters?: {
    modality?: string;
    search?: string;
    language?: string;
    videoOnly?: boolean;
    sort?: SortMode;
    dateWindow?: 'all' | '24h' | '7d';
  }): {
    articles: NewsArticle[];
    lastUpdatedAt: string;
    totalCached: number;
    rateLimited: boolean;
  } {
    let list = Array.from(this.articlesById.values());

    if (filters?.videoOnly) {
      list = list.filter((a) => Boolean(a.videoUrl));
    }

    if (filters?.modality && filters.modality !== 'all') {
      list = list.filter((a) => a.modality === filters.modality);
    }

    if (filters?.language && filters.language !== 'all') {
      list = list.filter((a) => a.language === filters.language);
    }

    if (filters?.dateWindow === '24h') {
      const cutoff = Date.now() - 24 * 60 * 60 * 1000;
      list = list.filter((a) => Date.parse(a.pubDate) >= cutoff);
    } else if (filters?.dateWindow === '7d') {
      const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
      list = list.filter((a) => Date.parse(a.pubDate) >= cutoff);
    }

    if (filters?.search && filters.search.trim().length > 0) {
      const q = filters.search.trim().toLowerCase();
      list = list.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q) ||
          a.competitionTag.toLowerCase().includes(q) ||
          a.sourceName.toLowerCase().includes(q) ||
          a.country.some((c) => c.toLowerCase().includes(q)) ||
          a.keywords.some((k) => k.toLowerCase().includes(q))
      );
    }

    if (filters?.sort === 'relevance') {
      list.sort((a, b) => {
        if (b.relevanceScore !== a.relevanceScore) {
          return b.relevanceScore - a.relevanceScore;
        }
        return Date.parse(b.pubDate) - Date.parse(a.pubDate);
      });
    } else {
      list.sort((a, b) => Date.parse(b.pubDate) - Date.parse(a.pubDate));
    }

    return {
      articles: list,
      lastUpdatedAt: this.lastUpdatedAt,
      totalCached: this.articlesById.size,
      rateLimited: Date.now() - this.lastRateLimitAt < 60_000,
    };
  }

  public getAdMobStatus(): AdMobConfigStatus {
    const appId = (process.env.ADMOB_APP_ID || '').trim();
    const bannerId = (process.env.ADMOB_BANNER_UNIT_ID || '').trim();
    const interstitialId = (process.env.ADMOB_INTERSTITIAL_UNIT_ID || '').trim();
    const newsDataKey = (process.env.NEWSDATA_API_KEY || '').trim();

    const appIdRegex = /^ca-app-pub-\d{16}~\d+$/;
    const unitIdRegex = /^ca-app-pub-\d{16}\/\d+$/;

    const appIdValid = appIdRegex.test(appId);
    const bannerUnitIdValid = unitIdRegex.test(bannerId);
    const interstitialUnitIdValid = unitIdRegex.test(interstitialId);

    const misconfiguredNewsDataKeyDetected =
      [appId, bannerId, interstitialId].some(
        (val) => val.startsWith('pub_') || (newsDataKey && val === newsDataKey)
      );

    return {
      configured: appIdValid && (bannerUnitIdValid || interstitialUnitIdValid),
      hasAppId: Boolean(appId),
      hasBannerUnitId: Boolean(bannerId),
      hasInterstitialUnitId: Boolean(interstitialId),
      appIdValid,
      bannerUnitIdValid,
      interstitialUnitIdValid,
      misconfiguredNewsDataKeyDetected,
      bannerUnitId: bannerUnitIdValid ? bannerId : null,
      interstitialUnitId: interstitialUnitIdValid ? interstitialId : null,
    };
  }

  private async fetchBucket(bucket: QueryBucket, force = false): Promise<NewsArticle[]> {
    const apiKey = process.env.NEWSDATA_API_KEY;
    if (!apiKey) {
      console.error('[SportsNewsEngine] NEWSDATA_API_KEY não configurada no servidor.');
      return [];
    }

    const now = Date.now();
    const lastFetched = this.bucketLastFetched.get(bucket.key) || 0;
    if (!force && now - lastFetched < 120_000) {
      return [];
    }
    this.bucketLastFetched.set(bucket.key, now);

    const url = new URL('https://newsdata.io/api/1/latest');
    url.searchParams.set('apikey', apiKey);
    if (bucket.qInTitle) {
      url.searchParams.set('qInTitle', bucket.qInTitle);
    } else if (bucket.q) {
      url.searchParams.set('q', bucket.q);
    }
    if (bucket.category) {
      url.searchParams.set('category', bucket.category);
    }
    if (bucket.country) {
      url.searchParams.set('country', bucket.country);
    }
    if (bucket.videoOnly) {
      url.searchParams.set('video', '1');
    }
    url.searchParams.set('language', bucket.language);
    url.searchParams.set('removeduplicate', '1');

    try {
      const res = await fetch(url.toString(), {
        headers: { Accept: 'application/json' },
      });

      if (res.status === 429) {
        this.lastRateLimitAt = Date.now();
        console.warn('[SportsNewsEngine] Limite temporário da NewsData.io atingido.');
        return [];
      }

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        console.error(`[SportsNewsEngine] Erro (${res.status}) em ${bucket.key}:`, errText.slice(0, 180));
        return [];
      }

      const payload = (await res.json()) as RawNewsDataResponse;
      if (payload.status !== 'success' || !Array.isArray(payload.results)) {
        return [];
      }

      const newlyAdded: NewsArticle[] = [];

      for (const raw of payload.results) {
        if (!isRelevantSportsArticle(raw)) continue;

        const id = raw.article_id || raw.link || '';
        const title = (raw.title || '').trim();
        const normalizedTitleKey = title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 72);

        if (!id || !title || this.articlesById.has(id) || this.seenTitles.has(normalizedTitleKey)) {
          continue;
        }

        const description = cleanDescription(raw.description, title);
        const keywords = Array.isArray(raw.keywords) ? raw.keywords.slice(0, 6) : [];
        const { modality, competitionTag, relevanceScore } = classifyArticle(
          title,
          description,
          keywords,
          bucket
        );

        const article: NewsArticle = {
          id,
          title,
          description,
          link: raw.link!,
          imageUrl: raw.image_url && raw.image_url.startsWith('http') ? raw.image_url : null,
          videoUrl: raw.video_url && raw.video_url.startsWith('http') ? raw.video_url : null,
          fallbackImage: MODALITY_MAP[modality].fallbackImage,
          sourceName: raw.source_name || raw.source_id || 'Redação Desportiva',
          sourceIcon: raw.source_icon || null,
          pubDate: normalizePubDate(raw.pubDate),
          language: normalizeLanguage(raw.language),
          country: Array.isArray(raw.country) ? raw.country : [],
          modality,
          competitionTag,
          keywords,
          relevanceScore,
        };

        this.articlesById.set(id, article);
        this.seenTitles.add(normalizedTitleKey);
        newlyAdded.push(article);
      }

      if (newlyAdded.length > 0) {
        this.lastUpdatedAt = new Date().toISOString();
        this.trimStore();
        for (const listener of this.listeners) {
          listener(newlyAdded);
        }
      }

      return newlyAdded;
    } catch (err) {
      console.error(`[SportsNewsEngine] Falha ao consultar ${bucket.key}:`, err);
      return [];
    }
  }

  private trimStore(): void {
    if (this.articlesById.size <= 350) return;
    const sorted = Array.from(this.articlesById.values()).sort(
      (a, b) => Date.parse(b.pubDate) - Date.parse(a.pubDate)
    );
    const keep = sorted.slice(0, 300);
    this.articlesById = new Map(keep.map((a) => [a.id, a]));
  }
}

export const newsEngine = new SportsNewsEngine();
