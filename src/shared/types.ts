export type ModalityId =
  | 'futebol'
  | 'basquetebol'
  | 'tenis'
  | 'andebol'
  | 'voleibol'
  | 'atletismo'
  | 'formula1'
  | 'boxe'
  | 'mma'
  | 'rugby'
  | 'basebol'
  | 'outros';

export type SupportedLanguage = 'pt' | 'en' | 'fr' | 'es';
export type SortMode = 'recent' | 'relevance';

export interface ModalityMeta {
  id: ModalityId;
  label: Record<SupportedLanguage, string>;
  description: Record<SupportedLanguage, string>;
  examples: string[];
  fallbackImage: string;
}

export const MODALITIES: ModalityMeta[] = [
  {
    id: 'futebol',
    label: { pt: 'Futebol', en: 'Football', fr: 'Football', es: 'Fútbol' },
    description: {
      pt: 'Champions League, Premier League, La Liga, Serie A, Bundesliga, Ligue 1, Angola e PALOP.',
      en: 'Champions League, Premier League, La Liga, Serie A, Bundesliga, Ligue 1, Africa & World Cup.',
      fr: 'Ligue des Champions, Premier League, La Liga, Serie A, Bundesliga, Ligue 1 et Afrique.',
      es: 'Champions League, Premier League, La Liga, Serie A, Bundesliga, Ligue 1 y Mundial.',
    },
    examples: ['Champions League', 'Premier League', 'Angola & PALOP', 'Transferências'],
    fallbackImage: '/src/assets/images/cover_football_stadium_1797526183438.jpg',
  },
  {
    id: 'basquetebol',
    label: { pt: 'Basquetebol', en: 'Basketball', fr: 'Basket-ball', es: 'Baloncesto' },
    description: {
      pt: 'NBA, WNBA, Euroliga, campeonatos africanos e ligas internacionais.',
      en: 'NBA, WNBA, EuroLeague and top international basketball competitions.',
      fr: 'NBA, WNBA, Euroligue et grandes ligues internationales.',
      es: 'NBA, WNBA, Euroliga y principales ligas internacionales.',
    },
    examples: ['NBA', 'WNBA', 'Euroliga', 'BAL'],
    fallbackImage: '/src/assets/images/cover_basketball_arena_1797526184640.jpg',
  },
  {
    id: 'tenis',
    label: { pt: 'Ténis', en: 'Tennis', fr: 'Tennis', es: 'Tenis' },
    description: {
      pt: 'Circuitos ATP, WTA, Grand Slams, rankings mundiais e torneios internacionais.',
      en: 'ATP, WTA, Grand Slams, world rankings and tournament news.',
      fr: 'Circuits ATP, WTA, Grand Chelem et classements mondiaux.',
      es: 'Circuitos ATP, WTA, Grand Slams y rankings mundiales.',
    },
    examples: ['ATP', 'WTA', 'Grand Slams', 'Rankings'],
    fallbackImage: '/src/assets/images/cover_tennis_court_1797526184044.jpg',
  },
  {
    id: 'andebol',
    label: { pt: 'Andebol', en: 'Handball', fr: 'Handball', es: 'Balonmano' },
    description: {
      pt: 'Campeonato Mundial, Europeu, EHF Champions League, clubes e seleções.',
      en: 'World and European Championships, EHF Champions League and national leagues.',
      fr: 'Championnats du monde et d’Europe, Ligue des Champions EHF et clubs.',
      es: 'Mundial, Europeo, EHF Champions League y ligas nacionales.',
    },
    examples: ['Mundial', 'Europeu', 'EHF Champions', 'Seleções'],
    fallbackImage: '/src/assets/images/cover_handball_match_1797526185212.jpg',
  },
  {
    id: 'voleibol',
    label: { pt: 'Voleibol', en: 'Volleyball', fr: 'Volley-ball', es: 'Voleibol' },
    description: {
      pt: 'Liga das Nações, campeonatos mundiais, clubes europeus e voleibol de praia.',
      en: 'Volleyball Nations League, World Championships and club leagues.',
      fr: 'Ligue des Nations, championnats du monde et ligues de clubs.',
      es: 'Liga de Naciones, campeonatos mundiales y clubes.',
    },
    examples: ['VNL', 'Mundial', 'Superliga', 'Praia'],
    fallbackImage: '/src/assets/images/cover_handball_match_1797526185212.jpg',
  },
  {
    id: 'atletismo',
    label: { pt: 'Atletismo', en: 'Athletics', fr: 'Athlétisme', es: 'Atletismo' },
    description: {
      pt: 'Diamond League, maratonas internacionais, Campeonatos do Mundo e recordes.',
      en: 'Diamond League, major marathons, World Athletics Championships and records.',
      fr: 'Diamond League, marathons internationaux et Championnats du monde.',
      es: 'Diamond League, maratones internacionales y Mundiales.',
    },
    examples: ['Diamond League', 'Maratonas', 'World Athletics'],
    fallbackImage: '/src/assets/images/cover_tennis_court_1797526184044.jpg',
  },
  {
    id: 'formula1',
    label: { pt: 'Fórmula 1', en: 'Formula 1', fr: 'Formule 1', es: 'Fórmula 1' },
    description: {
      pt: 'Grandes Prémios, classificações, construtores, pilotos e treinos.',
      en: 'Grand Prix weekends, drivers, constructors and race analyses.',
      fr: 'Grands Prix, classements pilotes et constructeurs.',
      es: 'Grandes Premios, clasificaciones, escuderías y pilotos.',
    },
    examples: ['Grande Prémio', 'Construtores', 'Qualificação'],
    fallbackImage: '/src/assets/images/cover_football_stadium_1797526183438.jpg',
  },
  {
    id: 'boxe',
    label: { pt: 'Boxe', en: 'Boxing', fr: 'Boxe', es: 'Boxeo' },
    description: {
      pt: 'Combates pelo título mundial WBC, WBA, IBF, WBO e pesos pesados.',
      en: 'World title bouts across WBC, WBA, IBF, WBO and heavyweight divisions.',
      fr: 'Combats pour les titres mondiaux WBC, WBA, IBF et WBO.',
      es: 'Combates por títulos mundiales WBC, WBA, IBF y WBO.',
    },
    examples: ['WBC / WBA', 'Pesos Pesados', 'Cartéis'],
    fallbackImage: '/src/assets/images/cover_handball_match_1797526185212.jpg',
  },
  {
    id: 'mma',
    label: { pt: 'MMA', en: 'MMA', fr: 'MMA', es: 'MMA' },
    description: {
      pt: 'UFC, PFL, Bellator, disputas de cinturão e resultados de eventos.',
      en: 'UFC, PFL, title fights, rankings and fight night coverage.',
      fr: 'UFC, PFL, combats pour la ceinture et résultats.',
      es: 'UFC, PFL, peleas titulares y resultados.',
    },
    examples: ['UFC', 'PFL', 'Cinturão'],
    fallbackImage: '/src/assets/images/cover_basketball_arena_1797526184640.jpg',
  },
  {
    id: 'rugby',
    label: { pt: 'Rugby', en: 'Rugby', fr: 'Rugby', es: 'Rugby' },
    description: {
      pt: 'Six Nations, Rugby Championship, Mundial e competições de clubes.',
      en: 'Six Nations, Rugby Championship, World Cup and club tournaments.',
      fr: 'Tournoi des Six Nations, Top 14 et Coupe du Monde.',
      es: 'Seis Naciones, Rugby Championship y Copa del Mundo.',
    },
    examples: ['Six Nations', 'Top 14', 'Mundial'],
    fallbackImage: '/src/assets/images/cover_football_stadium_1797526183438.jpg',
  },
  {
    id: 'basebol',
    label: { pt: 'Basebol', en: 'Baseball', fr: 'Baseball', es: 'Béisbol' },
    description: {
      pt: 'MLB, World Series, estatísticas de época e transferências.',
      en: 'MLB, World Series, season news and player updates.',
      fr: 'MLB, World Series et actualités de la saison.',
      es: 'MLB, Serie Mundial y noticias de temporada.',
    },
    examples: ['MLB', 'World Series', 'Playoffs'],
    fallbackImage: '/src/assets/images/cover_tennis_court_1797526184044.jpg',
  },
  {
    id: 'outros',
    label: { pt: 'Outros desportos', en: 'Other Sports', fr: 'Autres sports', es: 'Otros deportes' },
    description: {
      pt: 'Ciclismo, natação, golfe, desportos motorizados, olímpicos e mais.',
      en: 'Cycling, swimming, golf, motorsport and Olympic disciplines.',
      fr: 'Cyclisme, natation, golf et disciplines olympiques.',
      es: 'Ciclismo, natación, golf y disciplinas olímpicas.',
    },
    examples: ['Ciclismo', 'Natação', 'Golfe', 'Olímpicos'],
    fallbackImage: '/src/assets/images/cover_tennis_court_1797526184044.jpg',
  },
];

export const MODALITY_MAP: Record<ModalityId, ModalityMeta> = MODALITIES.reduce(
  (acc, m) => {
    acc[m.id] = m;
    return acc;
  },
  {} as Record<ModalityId, ModalityMeta>
);

export interface SubCompetitionOption {
  id: string;
  label: string;
  queryTerms: string[];
}

export const PRIORITY_COMPETITIONS: Record<'futebol' | 'basquetebol' | 'tenis' | 'andebol', SubCompetitionOption[]> = {
  futebol: [
    { id: 'all', label: 'Todas as competições', queryTerms: [] },
    { id: 'ucl', label: 'UEFA Champions League', queryTerms: ['champions league', 'uefa'] },
    { id: 'premier', label: 'Premier League', queryTerms: ['premier league', 'arsenal', 'liverpool', 'manchester', 'chelsea'] },
    { id: 'laliga', label: 'La Liga', queryTerms: ['la liga', 'laliga', 'real madrid', 'barcelona', 'barça', 'atletico', 'atlético', 'sevilla', 'athletic', 'villarreal', 'betis', 'girona'] },
    { id: 'seriea', label: 'Serie A', queryTerms: ['serie a', 'inter', 'milan', 'juventus', 'napoli'] },
    { id: 'bundesliga', label: 'Bundesliga', queryTerms: ['bundesliga', 'bayern', 'dortmund'] },
    { id: 'ligue1', label: 'Ligue 1', queryTerms: ['ligue 1', 'psg', 'marseille', 'lyon'] },
    {
      id: 'palop',
      label: 'África & PALOP (Angola, Moz, CV, STP, SA)',
      queryTerms: [
        'angola',
        'palop',
        'girabola',
        'petro',
        '1º de agosto',
        '1.º de agosto',
        'caf',
        'moçambique',
        'mocambique',
        'mozambique',
        'moçambola',
        'mocambola',
        'mambas',
        'songo',
        'cabo verde',
        'cabo-verdiana',
        'tubarões azuis',
        'são tomé',
        'sao tome',
        'príncipe',
        'áfrica do sul',
        'africa do sul',
        'south africa',
        'kaizer chiefs',
        'orlando pirates',
        'sundowns',
        'psl',
        'betway premiership',
        'bafana',
        'afcon',
        'africa',
        'áfrica',
      ],
    },
    { id: 'mundial', label: 'Mundial & Seleções', queryTerms: ['world cup', 'mundial', 'fifa', 'seleção', 'euro', 'copa'] },
    { id: 'transfers', label: 'Transferências', queryTerms: ['transfer', 'transferência', 'contratação', 'mercado', 'signing', 'mercado de'] },
  ],
  basquetebol: [
    { id: 'all', label: 'Todas as ligas', queryTerms: [] },
    { id: 'nba', label: 'NBA', queryTerms: ['nba', 'lakers', 'celtics', 'warriors', 'nuggets', 'bucks'] },
    { id: 'wnba', label: 'WNBA', queryTerms: ['wnba'] },
    { id: 'intl', label: 'Euroliga & Ligas Internacionais', queryTerms: ['euroleague', 'euroliga', 'fiba', 'basquetebol', 'basketball', 'bal'] },
  ],
  tenis: [
    { id: 'all', label: 'Todos os circuitos', queryTerms: [] },
    { id: 'atp', label: 'ATP Tour', queryTerms: ['atp', 'alcaraz', 'sinner', 'djokovic', 'zverev'] },
    { id: 'wta', label: 'WTA Tour', queryTerms: ['wta', 'swiatek', 'sabalenka', 'gauff'] },
    { id: 'slams', label: 'Grand Slams & Rankings', queryTerms: ['grand slam', 'wimbledon', 'roland garros', 'us open', 'australian open', 'ranking'] },
  ],
  andebol: [
    { id: 'all', label: 'Todas as competições', queryTerms: [] },
    { id: 'intl', label: 'Mundial, Europeu & EHF', queryTerms: ['world', 'mundial', 'european', 'europeu', 'ehf', 'champions'] },
    { id: 'clubs', label: 'Clubes & Campeonatos Nacionais', queryTerms: ['andebol', 'handball', 'balonmano', 'seleção', 'liga'] },
  ],
};

export interface NewsArticle {
  id: string;
  title: string;
  description: string;
  link: string;
  imageUrl: string | null;
  videoUrl: string | null;
  fallbackImage: string;
  sourceName: string;
  sourceIcon: string | null;
  pubDate: string;
  language: SupportedLanguage;
  country: string[];
  modality: ModalityId;
  competitionTag: string;
  keywords: string[];
  relevanceScore: number;
}

export interface NewsFeedResponse {
  articles: NewsArticle[];
  lastUpdatedAt: string;
  totalCached: number;
  apiStatus: 'ok' | 'degraded';
  rateLimited?: boolean;
  archiveFallbackUsed?: boolean;
}

export type NotificationTriggerKind = 'goals_results' | 'breaking_news' | 'match_start';

export interface PushPreferences {
  enabled: boolean;
  browserPushGranted: boolean;
  modalities: ModalityId[];
  triggerKinds: NotificationTriggerKind[];
  languageFilter: 'all' | SupportedLanguage;
  customKeywords: string[];
  soundEnabled: boolean;
}

export interface PushAlertLog {
  id: string;
  article: NewsArticle;
  matchedReason: string;
  triggeredAt: string;
  read: boolean;
}

export interface AdMobConfigStatus {
  configured: boolean;
  hasAppId: boolean;
  hasBannerUnitId: boolean;
  hasInterstitialUnitId: boolean;
  appIdValid: boolean;
  bannerUnitIdValid: boolean;
  interstitialUnitIdValid: boolean;
  misconfiguredNewsDataKeyDetected: boolean;
  bannerUnitId: string | null;
  interstitialUnitId: string | null;
}

export const DEFAULT_PUSH_PREFERENCES: PushPreferences = {
  enabled: true,
  browserPushGranted: false,
  modalities: ['futebol', 'basquetebol', 'tenis', 'andebol'],
  triggerKinds: ['goals_results', 'breaking_news', 'match_start'],
  languageFilter: 'all',
  customKeywords: ['Champions League', 'Angola', 'NBA', 'ATP'],
  soundEnabled: false,
};
