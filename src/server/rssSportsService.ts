import { createHash } from 'crypto';
import { MODALITY_MAP, type ModalityId, type NewsArticle, type SupportedLanguage } from '../shared/types.ts';

interface RssFeedSource {
  key: string;
  url: string;
  sourceName: string;
  language: SupportedLanguage;
  modality: ModalityId;
  competitionTag: string;
  country: string[];
  keywords: string[];
  isGoogleNews?: boolean;
}

export const SPORTS_RSS_FEEDS: RssFeedSource[] = [
  {
    key: 'laliga_pt',
    url: 'https://news.google.com/rss/search?q=%22Real+Madrid%22+OR+Barcelona+%22La+Liga%22+futebol&hl=pt-PT&gl=PT&ceid=PT:pt',
    sourceName: 'La Liga Press',
    language: 'pt',
    modality: 'futebol',
    competitionTag: 'La Liga',
    country: ['spain', 'portugal'],
    keywords: ['La Liga', 'Real Madrid', 'Barcelona', 'Atlético de Madrid'],
    isGoogleNews: true,
  },
  {
    key: 'angola_girabola_pt',
    url: 'https://news.google.com/rss/search?q=Girabola+OR+%22Petro+de+Luanda%22+OR+%221%C2%BA+de+Agosto%22+OR+%22futebol+Angola%22&hl=pt-PT&gl=PT&ceid=PT:pt',
    sourceName: 'Futebol Angola',
    language: 'pt',
    modality: 'futebol',
    competitionTag: 'África & PALOP',
    country: ['angola'],
    keywords: ['Angola', 'Girabola', 'Petro de Luanda', 'PALOP', 'África'],
    isGoogleNews: true,
  },
  {
    key: 'mozambique_pt',
    url: 'https://news.google.com/rss/search?q=Mo%C3%A7ambola+OR+%22futebol+Mo%C3%A7ambique%22+OR+Mambas+OR+%22UD+Songo%22&hl=pt-PT&gl=PT&ceid=PT:pt',
    sourceName: 'Futebol Moçambique',
    language: 'pt',
    modality: 'futebol',
    competitionTag: 'África & PALOP',
    country: ['mozambique'],
    keywords: ['Moçambique', 'Mozambique', 'Moçambola', 'Mambas', 'PALOP', 'África'],
    isGoogleNews: true,
  },
  {
    key: 'caboverde_pt',
    url: 'https://news.google.com/rss/search?q=%22futebol+Cabo+Verde%22+OR+%22Tubar%C3%B5es+Azuis%22+OR+%22campeonato+Cabo+Verde%22&hl=pt-PT&gl=PT&ceid=PT:pt',
    sourceName: 'Futebol Cabo Verde',
    language: 'pt',
    modality: 'futebol',
    competitionTag: 'África & PALOP',
    country: ['cape verde'],
    keywords: ['Cabo Verde', 'Tubarões Azuis', 'PALOP', 'África'],
    isGoogleNews: true,
  },
  {
    key: 'saotome_pt',
    url: 'https://news.google.com/rss/search?q=%22S%C3%A3o+Tom%C3%A9+e+Pr%C3%ADncipe%22+futebol+OR+sele%C3%A7%C3%A3o+OR+campeonato&hl=pt-PT&gl=PT&ceid=PT:pt',
    sourceName: 'Futebol São Tomé e Príncipe',
    language: 'pt',
    modality: 'futebol',
    competitionTag: 'África & PALOP',
    country: ['sao tome and principe'],
    keywords: ['São Tomé e Príncipe', 'São Tomé', 'PALOP', 'África'],
    isGoogleNews: true,
  },
  {
    key: 'bbc_africa',
    url: 'https://feeds.bbci.co.uk/sport/africa/rss.xml',
    sourceName: 'BBC Sport Africa',
    language: 'en',
    modality: 'futebol',
    competitionTag: 'África & PALOP',
    country: ['south africa', 'angola', 'nigeria', 'morocco'],
    keywords: ['Africa', 'CAF', 'AFCON', 'African Football'],
  },
  {
    key: 'sa_citizen',
    url: 'https://www.citizen.co.za/sport/soccer/local-soccer/feed/',
    sourceName: 'The Citizen · South Africa',
    language: 'en',
    modality: 'futebol',
    competitionTag: 'África & PALOP',
    country: ['south africa'],
    keywords: ['South Africa', 'África do Sul', 'PSL', 'Betway Premiership', 'Kaizer Chiefs', 'Orlando Pirates'],
  },
  {
    key: 'sa_farpost',
    url: 'https://farpost.co.za/feed/',
    sourceName: 'FARPost · África',
    language: 'en',
    modality: 'futebol',
    competitionTag: 'África & PALOP',
    country: ['south africa'],
    keywords: ['South Africa', 'África do Sul', 'PSL', 'CAF', 'Mamelodi Sundowns'],
  },
  {
    key: 'sa_idiskitimes',
    url: 'https://www.idiskitimes.co.za/feed/',
    sourceName: 'iDiski Times · África',
    language: 'en',
    modality: 'futebol',
    competitionTag: 'África & PALOP',
    country: ['south africa'],
    keywords: ['South Africa', 'África do Sul', 'Betway Premiership', 'CAF'],
  },
  {
    key: 'marca_laliga',
    url: 'https://e00-marca.uecdn.es/rss/futbol/primera-division.xml',
    sourceName: 'MARCA · La Liga',
    language: 'es',
    modality: 'futebol',
    competitionTag: 'La Liga',
    country: ['spain'],
    keywords: ['La Liga', 'Real Madrid', 'Barcelona', 'Atlético de Madrid'],
  },
  {
    key: 'bbc_football',
    url: 'https://feeds.bbci.co.uk/sport/football/rss.xml',
    sourceName: 'BBC Sport',
    language: 'en',
    modality: 'futebol',
    competitionTag: 'Futebol Internacional',
    country: ['united kingdom'],
    keywords: ['Premier League', 'Champions League', 'Football'],
  },
  {
    key: 'record_pt',
    url: 'https://www.record.pt/rss',
    sourceName: 'Record',
    language: 'pt',
    modality: 'futebol',
    competitionTag: 'Futebol Internacional',
    country: ['portugal'],
    keywords: ['Futebol', 'Liga Portugal', 'Champions League'],
  },
  {
    key: 'globo_esporte',
    url: 'https://ge.globo.com/Esportes/Rss/0,,AS0-9860,00.xml',
    sourceName: 'ge.globo',
    language: 'pt',
    modality: 'futebol',
    competitionTag: 'Futebol Internacional',
    country: ['brazil'],
    keywords: ['Futebol', 'Brasileirão', 'Internacional'],
  },
  {
    key: 'bbc_basketball',
    url: 'https://feeds.bbci.co.uk/sport/basketball/rss.xml',
    sourceName: 'BBC Sport',
    language: 'en',
    modality: 'basquetebol',
    competitionTag: 'Basquetebol Internacional',
    country: ['united kingdom'],
    keywords: ['NBA', 'Basketball'],
  },
  {
    key: 'marca_nba',
    url: 'https://e00-marca.uecdn.es/rss/baloncesto/nba.xml',
    sourceName: 'MARCA · NBA',
    language: 'es',
    modality: 'basquetebol',
    competitionTag: 'NBA',
    country: ['spain'],
    keywords: ['NBA', 'Baloncesto'],
  },
  {
    key: 'bbc_tennis',
    url: 'https://feeds.bbci.co.uk/sport/tennis/rss.xml',
    sourceName: 'BBC Sport',
    language: 'en',
    modality: 'tenis',
    competitionTag: 'ATP & WTA Tour',
    country: ['united kingdom'],
    keywords: ['ATP', 'WTA', 'Tennis', 'Grand Slam'],
  },
  {
    key: 'marca_tenis',
    url: 'https://e00-marca.uecdn.es/rss/tenis.xml',
    sourceName: 'MARCA · Tenis',
    language: 'es',
    modality: 'tenis',
    competitionTag: 'Circuito de Ténis',
    country: ['spain'],
    keywords: ['ATP', 'WTA', 'Alcaraz', 'Tenis'],
  },
  {
    key: 'marca_handball',
    url: 'https://e00-marca.uecdn.es/rss/balonmano.xml',
    sourceName: 'MARCA · Balonmano',
    language: 'es',
    modality: 'andebol',
    competitionTag: 'Andebol Internacional',
    country: ['spain'],
    keywords: ['Andebol', 'Balonmano', 'Handball', 'EHF'],
  },
  {
    key: 'bbc_f1',
    url: 'https://feeds.bbci.co.uk/sport/formula1/rss.xml',
    sourceName: 'BBC Sport',
    language: 'en',
    modality: 'formula1',
    competitionTag: 'Fórmula 1',
    country: ['united kingdom'],
    keywords: ['Formula 1', 'F1', 'Grand Prix'],
  },
  {
    key: 'bbc_athletics',
    url: 'https://feeds.bbci.co.uk/sport/athletics/rss.xml',
    sourceName: 'BBC Sport',
    language: 'en',
    modality: 'atletismo',
    competitionTag: 'Atletismo Mundial',
    country: ['united kingdom'],
    keywords: ['Athletics', 'Diamond League', 'Marathon'],
  },
  {
    key: 'bbc_boxing',
    url: 'https://feeds.bbci.co.uk/sport/boxing/rss.xml',
    sourceName: 'BBC Sport',
    language: 'en',
    modality: 'boxe',
    competitionTag: 'Boxe Mundial',
    country: ['united kingdom'],
    keywords: ['Boxing', 'World Title'],
  },
  {
    key: 'bbc_mma',
    url: 'https://feeds.bbci.co.uk/sport/mixed-martial-arts/rss.xml',
    sourceName: 'BBC Sport · MMA',
    language: 'en',
    modality: 'mma',
    competitionTag: 'UFC & MMA',
    country: ['united kingdom'],
    keywords: ['MMA', 'UFC', 'Octagon'],
  },
  {
    key: 'bbc_rugby',
    url: 'https://feeds.bbci.co.uk/sport/rugby-union/rss.xml',
    sourceName: 'BBC Sport',
    language: 'en',
    modality: 'rugby',
    competitionTag: 'Rugby Internacional',
    country: ['united kingdom'],
    keywords: ['Rugby', 'Six Nations'],
  },
];

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_m, dec) => String.fromCharCode(Number(dec)))
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTag(block: string, tag: string): string {
  const regex = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const match = block.match(regex);
  return match ? decodeHtmlEntities(match[1]) : '';
}

function extractImageUrl(block: string): string | null {
  const mediaMatch =
    block.match(/<media:(?:content|thumbnail)[^>]+url=["']([^"']+)["']/i) ||
    block.match(/<enclosure[^>]+url=["']([^"']+\.(?:jpg|jpeg|png|webp)[^"']*)["']/i) ||
    block.match(/<img[^>]+src=["']([^"']+)["']/i);
  const candidate = mediaMatch?.[1]?.trim();
  if (!candidate || !candidate.startsWith('http')) return null;
  if (/\.(mp4|m3u8|webm|mov)(\?|$)/i.test(candidate)) return null;
  return candidate;
}

function extractVideoUrl(block: string, link: string): string | null {
  const mediaVideoMatch =
    block.match(/<media:content[^>]+type=["']video\/[^"']+["'][^>]+url=["']([^"']+)["']/i) ||
    block.match(/<media:content[^>]+url=["']([^"']+\.(?:mp4|m3u8|webm|mov)[^"']*)["']/i) ||
    block.match(/<enclosure[^>]+type=["']video\/[^"']+["'][^>]+url=["']([^"']+)["']/i) ||
    block.match(/<enclosure[^>]+url=["']([^"']+\.(?:mp4|m3u8|webm|mov)[^"']*)["']/i);
  const candidate = mediaVideoMatch?.[1]?.trim();
  if (candidate && candidate.startsWith('http')) {
    return candidate;
  }
  if (/(youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/|vimeo\.com\/\d+)/i.test(link)) {
    return link;
  }
  return null;
}

function inferCompetitionFromText(text: string, fallbackTag: string): string {
  const lower = text.toLowerCase();
  if (
    /(angola|palop|girabola|petro de luanda|1º de agosto|1\.º de agosto|moçambique|mocambique|mozambique|moçambola|mambas|cabo verde|tubarões azuis|são tomé|sao tome|áfrica do sul|south africa|kaizer chiefs|orlando pirates|sundowns|betway premiership|caf\b|afcon)/i.test(
      lower
    )
  ) {
    return 'África & PALOP';
  }
  if (/(real madrid|barcelona|barça|atletico|atlético|laliga|la liga|sevilla|valencia|villarreal|athletic)/i.test(lower)) {
    return 'La Liga';
  }
  if (/(champions league|ucl)/i.test(lower)) return 'UEFA Champions League';
  if (/(premier league|arsenal|liverpool|manchester|chelsea|tottenham)/i.test(lower)) return 'Premier League';
  if (/(nba|lakers|celtics|warriors)/i.test(lower)) return 'NBA';
  if (/(ehf|balonmano|andebol|handball)/i.test(lower)) return 'Andebol Internacional';
  if (/(ufc|mma)/i.test(lower)) return 'UFC & MMA';
  return fallbackTag;
}

export async function fetchRssSource(source: RssFeedSource, limit = 16): Promise<NewsArticle[]> {
  try {
    const res = await fetch(source.url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 SportsNewsIA/1.0',
        Accept: 'application/rss+xml, application/xml, text/xml',
      },
      signal: AbortSignal.timeout(7000),
    });

    if (!res.ok) return [];
    const xml = await res.text();
    const itemMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) || [];
    const articles: NewsArticle[] = [];

    for (const itemXml of itemMatches.slice(0, limit)) {
      let title = extractTag(itemXml, 'title');
      const link = extractTag(itemXml, 'link') || extractTag(itemXml, 'guid');
      if (!title || !link || !link.startsWith('http')) continue;

      let resolvedSourceName = source.sourceName;
      if (source.isGoogleNews) {
        const xmlSource = extractTag(itemXml, 'source');
        if (xmlSource) {
          resolvedSourceName = xmlSource;
          const suffix = ` - ${xmlSource}`;
          if (title.endsWith(suffix)) {
            title = title.slice(0, -suffix.length).trim();
          }
        }
      }

      const rawDesc = extractTag(itemXml, 'description') || extractTag(itemXml, 'media:description');
      const cleanedRawDesc = source.isGoogleNews ? '' : rawDesc;
      const description =
        cleanedRawDesc && cleanedRawDesc !== title
          ? cleanedRawDesc.length > 260
            ? `${cleanedRawDesc.slice(0, 257).trim()}...`
            : cleanedRawDesc
          : `${resolvedSourceName} · Cobertura ${source.keywords[0] || source.competitionTag}. Clique para ler a notícia completa na publicação original.`;

      const rawDate = extractTag(itemXml, 'pubDate') || extractTag(itemXml, 'dc:date');
      const parsedDate = rawDate ? Date.parse(rawDate) : NaN;
      const pubDate = Number.isNaN(parsedDate)
        ? new Date().toISOString()
        : new Date(parsedDate).toISOString();

      const videoUrl = extractVideoUrl(itemXml, link);
      let imageUrl = extractImageUrl(itemXml);
      if (videoUrl && !imageUrl) {
        const ytMatch = videoUrl.match(/(?:v=|youtu\.be\/|\/shorts\/)([A-Za-z0-9_-]{6,})/);
        if (ytMatch?.[1]) {
          imageUrl = `https://i.ytimg.com/vi/${ytMatch[1]}/maxresdefault.jpg`;
        }
      }
      const competitionTag = inferCompetitionFromText(`${title} ${description}`, source.competitionTag);

      const linkHash = createHash('sha256').update(link).digest('hex').slice(0, 20);
      articles.push({
        id: `rss_${source.key}_${linkHash}`,
        title,
        description,
        link,
        imageUrl,
        videoUrl,
        fallbackImage: MODALITY_MAP[source.modality].fallbackImage,
        sourceName: resolvedSourceName,
        sourceIcon: null,
        pubDate,
        language: source.language,
        country: source.country,
        modality: source.modality,
        competitionTag,
        keywords: source.keywords,
        relevanceScore: competitionTag === 'La Liga' || competitionTag === 'África & PALOP' ? 95 : 86,
      });
    }

    return articles;
  } catch {
    return [];
  }
}

export async function fetchAllPriorityRssFeeds(): Promise<NewsArticle[]> {
  const settled = await Promise.allSettled(
    SPORTS_RSS_FEEDS.map((feed) => fetchRssSource(feed, 14))
  );
  const all: NewsArticle[] = [];
  for (const res of settled) {
    if (res.status === 'fulfilled') {
      all.push(...res.value);
    }
  }
  return all;
}
