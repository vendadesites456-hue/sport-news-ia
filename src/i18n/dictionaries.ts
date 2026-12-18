import type { SupportedLanguage } from '../shared/types.ts';

export interface AppDictionary {
  navHome: string;
  navFootball: string;
  navBasketball: string;
  navTennis: string;
  navHandball: string;
  navProfile: string;
  mainNavAria: string;
  bottomNavAria: string;
  liveConnected: string;
  reconnecting: string;
  offlineBadge: string;
  updatedAt: string;
  searchPlaceholder: string;
  filterDateAria: string;
  sortNewsAria: string;
  feedLanguageAria: string;
  allSources: string;
  sortRecent: string;
  sortRelevance: string;
  dateAll: string;
  date24h: string;
  date7d: string;
  refreshNow: string;
  refreshing: string;
  lightMode: string;
  darkMode: string;
  allModalities: string;
  videoOnly: string;
  videoBadge: string;
  watchVideo: string;
  playVideo: string;
  seeAllVideos: string;
  videoQualityLabel: string;
  videoQualityAuto: string;
  theaterMode: string;
  normalView: string;
  openVideoOriginal: string;
  readArticle: string;
  readSource: string;
  saveFavorite: string;
  savedFavorite: string;
  removeFavoriteAria: string;
  shareWhatsApp: string;
  shareMore: string;
  copyLink: string;
  linkCopied: string;
  leadStories: string;
  articlesCountLabel: string;
  availableNewsCount: string;
  moreNews: string;
  allShownAbove: string;
  videoSectionTitle: string;
  modalitiesDirectory: string;
  modalitiesDirectorySub: string;
  toggleAlertsFor: string;
  manageNotificationsBtn: string;
  noLiveTelemetryNotice: string;
  archiveFallbackNotice: string;
  viewFullArchive: string;
  rateLimitErrorNotice: string;
  retryBtn: string;
  emptyTitle: string;
  emptySubtitle: string;
  clearFilters: string;
  loadingAria: string;
  serverError: string;
  refreshError: string;
  installApp: string;
  installIos: string;
  iosInstallTitle: string;
  iosStep1: string;
  iosStep2: string;
  iosStep3: string;
  gotIt: string;
  footerTagline: string;
  closeModalAria: string;
  closeToastAria: string;
  translatingLabel: string;
  translatedTag: string;
  viewOriginal: string;
  viewTranslated: string;
  followCompetition: string;
  activeAlertCompetition: string;
  // Profile & Settings
  profileTitle: string;
  profileSubtitle: string;
  favoritesTab: string;
  historyTab: string;
  notificationsTab: string;
  settingsTab: string;
  pushTitle: string;
  pushGrantedDesc: string;
  pushDeniedDesc: string;
  pushDefaultDesc: string;
  enableBrowserPush: string;
  testAlertBtn: string;
  triggerTypesTitle: string;
  enableSystem: string;
  triggerGoalsResults: string;
  triggerBreakingNews: string;
  triggerMatchStart: string;
  subtleSoundLabel: string;
  favoriteModalitiesTitle: string;
  unselectAll: string;
  selectAll: string;
  followedKeywordsTitle: string;
  keywordPlaceholder: string;
  followBtn: string;
  alertsInboxTitle: string;
  markAllRead: string;
  clearBtn: string;
  alertsEmpty: string;
  favoritesEmptyTitle: string;
  favoritesEmptyDesc: string;
  historyTitle: string;
  clearHistory: string;
  historyEmptyTitle: string;
  historyEmptyDesc: string;
  readPrefix: string;
  uiLanguageTitle: string;
  autoLanguageOption: string;
  autoLanguageActiveHint: string;
  playStorePrepTitle: string;
  pwaManifestActive: string;
  pwaIconsReady: string;
  twaAssetlinksReady: string;
  androidBackendTitle: string;
  androidNativeLabel: string;
  webBrowserLabel: string;
  androidBackendHelp: string;
  saveUrlBtn: string;
  savedLabel: string;
  adMobTitle: string;
  adMobNoticeTitle: string;
  adMobNoticeBody: string;
  statusValid: string;
  statusInvalidFormat: string;
  statusNotConfigured: string;
  adBannerLabel: string;
  subCompetitions: Record<string, string>;
}

export const DICTIONARIES: Record<SupportedLanguage, AppDictionary> = {
  pt: {
    navHome: 'Início',
    navFootball: 'Futebol',
    navBasketball: 'Basquetebol',
    navTennis: 'Ténis',
    navHandball: 'Andebol',
    navProfile: 'Perfil',
    mainNavAria: 'Navegação principal',
    bottomNavAria: 'Menu inferior',
    liveConnected: 'Em direto',
    reconnecting: 'A ligar...',
    offlineBadge: 'Modo offline — a mostrar notícias em cache',
    updatedAt: 'Atualizado às',
    searchPlaceholder: 'Pesquisar equipa, jogador, país ou competição...',
    filterDateAria: 'Filtrar por data',
    sortNewsAria: 'Ordenar notícias',
    feedLanguageAria: 'Idioma das notícias',
    allSources: 'Todos',
    sortRecent: 'Mais recentes',
    sortRelevance: 'Relevância',
    dateAll: 'Qualquer data',
    date24h: 'Últimas 24h',
    date7d: 'Últimos 7 dias',
    refreshNow: 'Atualizar',
    refreshing: 'A atualizar...',
    lightMode: 'Modo Claro',
    darkMode: 'Modo Escuro',
    allModalities: 'Todas (12)',
    videoOnly: 'Vídeos',
    videoBadge: 'Vídeo',
    watchVideo: 'Assistir vídeo',
    playVideo: 'Reproduzir',
    seeAllVideos: 'Ver todos os vídeos',
    videoQualityLabel: 'Qualidade',
    videoQualityAuto: 'Auto (Máxima)',
    theaterMode: 'Modo Cinema HD',
    normalView: 'Vista normal',
    openVideoOriginal: 'Abrir player original',
    readArticle: 'Ler notícia completa',
    readSource: 'Ler na fonte original',
    saveFavorite: 'Guardar favorito',
    savedFavorite: 'Nos favoritos',
    removeFavoriteAria: 'Remover favorito',
    shareWhatsApp: 'WhatsApp',
    shareMore: 'Partilhar',
    copyLink: 'Copiar ligação',
    linkCopied: 'Ligação copiada',
    leadStories: 'Destaques Internacionais',
    articlesCountLabel: 'artigos',
    availableNewsCount: 'notícias disponíveis',
    moreNews: 'Últimas Notícias por Modalidade',
    allShownAbove: 'Todas as notícias deste filtro estão em destaque acima.',
    videoSectionTitle: 'Notícias em Vídeo',
    modalitiesDirectory: 'Todas as Modalidades',
    modalitiesDirectorySub: 'Cobertura internacional em 12 modalidades e alertas push',
    toggleAlertsFor: 'Alternar notificações para',
    manageNotificationsBtn: 'Gerir Notificações & Favoritos',
    noLiveTelemetryNotice:
      'Resultados numéricos ao vivo e tabelas classificativas requerem ligação a uma API desportiva dedicada. Exibimos abaixo notícias jornalísticas reais e verificadas sobre jogos, resultados reportados, calendários e transferências.',
    archiveFallbackNotice:
      'A incluir notícias anteriores do arquivo desportivo para garantir cobertura contínua neste filtro.',
    viewFullArchive: 'Ver todo o arquivo',
    rateLimitErrorNotice:
      'Limite temporário da API atingido. A exibir notícias do arquivo desportivo enquanto aguarda nova atualização.',
    retryBtn: 'Tentar novamente',
    emptyTitle: 'Sem notícias disponíveis para este filtro',
    emptySubtitle:
      'Não inventamos notícias nem resultados quando não existem dados recentes. Tente outro filtro ou atualize o feed.',
    clearFilters: 'Limpar filtros',
    loadingAria: 'A carregar notícias',
    serverError: 'Erro ao comunicar com o servidor.',
    refreshError: 'Erro ao atualizar notícias.',
    installApp: 'Instalar App',
    installIos: 'Instalar no iPhone',
    iosInstallTitle: 'Instalar ArenaPress no iOS',
    iosStep1: 'Toque no botão Partilhar na barra inferior do Safari.',
    iosStep2: 'Desça a lista e toque em Adicionar ao ecrã principal.',
    iosStep3: 'Confirme o nome ArenaPress e toque em Adicionar.',
    gotIt: 'Entendido',
    footerTagline: 'Plataforma internacional de notícias desportivas em tempo real',
    closeModalAria: 'Fechar leitura',
    closeToastAria: 'Fechar aviso',
    translatingLabel: 'A traduzir...',
    translatedTag: 'Traduzido',
    viewOriginal: 'Ver original',
    viewTranslated: 'Ver tradução',
    followCompetition: 'Seguir',
    activeAlertCompetition: 'Alerta ativo',
    profileTitle: 'Perfil & Preferências',
    profileSubtitle:
      'Gerencie alertas desportivos, favoritos, histórico de leitura, idioma e estado Play Store / AdMob.',
    favoritesTab: 'Favoritos',
    historyTab: 'Histórico',
    notificationsTab: 'Notificações',
    settingsTab: 'App & AdMob',
    pushTitle: 'Alertas Push em Tempo Real',
    pushGrantedDesc:
      'Notificações do navegador ativas. Receberá alertas das suas modalidades favoritas mesmo em segundo plano.',
    pushDeniedDesc:
      'Permissão bloqueada no navegador. Os alertas continuam disponíveis na caixa abaixo.',
    pushDefaultDesc:
      'Ative as notificações do navegador para receber alertas imediatos de golos, início de jogos e notícias urgentes.',
    enableBrowserPush: 'Ativar notificações do navegador',
    testAlertBtn: 'Testar alerta com notícia atual',
    triggerTypesTitle: 'Tipos de Alerta Desportivo',
    enableSystem: 'Ativar sistema',
    triggerGoalsResults: 'Golos e Resultados',
    triggerBreakingNews: 'Notícias Importantes',
    triggerMatchStart: 'Início de Jogos',
    subtleSoundLabel: 'Sinal sonoro discreto nos alertas',
    favoriteModalitiesTitle: 'Modalidades Favoritas (12)',
    unselectAll: 'Desmarcar todas',
    selectAll: 'Selecionar todas',
    followedKeywordsTitle: 'Equipas, Jogadores e Competições Seguidas',
    keywordPlaceholder: 'Ex: Petro de Luanda, Real Madrid, Lakers, Alcaraz...',
    followBtn: 'Seguir',
    alertsInboxTitle: 'Alertas Recebidos',
    markAllRead: 'Marcar lidos',
    clearBtn: 'Limpar',
    alertsEmpty:
      'Ainda não foram recebidos alertas nesta sessão. Use o botão de teste para validar.',
    favoritesEmptyTitle: 'Nenhuma notícia guardada nos favoritos',
    favoritesEmptyDesc:
      'Guarde qualquer notícia desportiva para consultar rapidamente mais tarde.',
    historyTitle: 'Histórico de Notícias Lidas',
    clearHistory: 'Limpar histórico',
    historyEmptyTitle: 'O seu histórico de leitura está vazio',
    historyEmptyDesc: 'As notícias que abrir para leitura ficam registadas aqui automaticamente.',
    readPrefix: 'Lida',
    uiLanguageTitle: 'Idioma da Interface',
    autoLanguageOption: 'Automático (Sistema/Localização)',
    autoLanguageActiveHint: 'Detetado automaticamente pelo dispositivo/fuso horário',
    playStorePrepTitle: 'Preparação Google Play Store (PWA / TWA)',
    pwaManifestActive: 'Web App Manifest (`ArenaPress`) e Service Worker offline ativos',
    pwaIconsReady: 'Ícones PNG 192x192, 512x512, maskable e Apple Touch configurados',
    twaAssetlinksReady: 'Modelo `/.well-known/assetlinks.json` pronto para assinatura SHA-256 TWA',
    androidBackendTitle: 'Servidor Backend para APK Android (Capacitor)',
    androidNativeLabel: 'Android Nativo',
    webBrowserLabel: 'Web Browser',
    androidBackendHelp:
      'Ao gerar o APK no Android Studio, indique aqui (ou em VITE_API_BASE_URL) o endereço HTTPS do seu servidor publicado para o APK carregar as notícias.',
    saveUrlBtn: 'Guardar URL',
    savedLabel: 'Guardado',
    adMobTitle: 'Validação Google AdMob',
    adMobNoticeTitle: 'Verificação do identificador fornecido',
    adMobNoticeBody:
      'O código pub_1879d17795b24cc2b5e296f76bf52b27 corresponde a uma chave da API NewsData.io (mantida apenas no servidor de notícias). IDs oficiais do Google AdMob seguem os formatos ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY (App ID) e ca-app-pub-XXXXXXXXXXXXXXXX/ZZZZZZZZZZ (Bloco de anúncio).',
    statusValid: 'Válido',
    statusInvalidFormat: 'Formato inválido',
    statusNotConfigured: 'Não configurado',
    adBannerLabel: 'Publicidade · Google AdMob',
    subCompetitions: {
      all: 'Todas as competições',
      ucl: 'UEFA Champions League',
      premier: 'Premier League',
      laliga: 'La Liga',
      seriea: 'Serie A',
      bundesliga: 'Bundesliga',
      ligue1: 'Ligue 1',
      palop: 'África & PALOP (Angola, Moz, CV, STP, SA)',
      mundial: 'Mundial & Seleções',
      transfers: 'Transferências',
      nba: 'NBA',
      wnba: 'WNBA',
      intl: 'Internacional',
      atp: 'ATP Tour',
      wta: 'WTA Tour',
      slams: 'Grand Slams & Rankings',
      clubs: 'Clubes & Campeonatos Nacionais',
    },
  },
  en: {
    navHome: 'Home',
    navFootball: 'Football',
    navBasketball: 'Basketball',
    navTennis: 'Tennis',
    navHandball: 'Handball',
    navProfile: 'Profile',
    mainNavAria: 'Main navigation',
    bottomNavAria: 'Bottom navigation',
    liveConnected: 'Live',
    reconnecting: 'Connecting...',
    offlineBadge: 'Offline mode — showing cached news',
    updatedAt: 'Updated at',
    searchPlaceholder: 'Search team, player, country or competition...',
    filterDateAria: 'Filter by date',
    sortNewsAria: 'Sort news',
    feedLanguageAria: 'News source language',
    allSources: 'All',
    sortRecent: 'Latest',
    sortRelevance: 'Relevance',
    dateAll: 'Any date',
    date24h: 'Last 24h',
    date7d: 'Last 7 days',
    refreshNow: 'Refresh',
    refreshing: 'Refreshing...',
    lightMode: 'Light Mode',
    darkMode: 'Dark Mode',
    allModalities: 'All (12)',
    videoOnly: 'Videos',
    videoBadge: 'Video',
    watchVideo: 'Watch video',
    playVideo: 'Play',
    seeAllVideos: 'See all videos',
    videoQualityLabel: 'Quality',
    videoQualityAuto: 'Auto (Max HD)',
    theaterMode: 'Theater Mode',
    normalView: 'Standard view',
    openVideoOriginal: 'Open original player',
    readArticle: 'Read full story',
    readSource: 'Read original source',
    saveFavorite: 'Save favorite',
    savedFavorite: 'Saved',
    removeFavoriteAria: 'Remove favorite',
    shareWhatsApp: 'WhatsApp',
    shareMore: 'Share',
    copyLink: 'Copy link',
    linkCopied: 'Link copied',
    leadStories: 'International Highlights',
    articlesCountLabel: 'articles',
    availableNewsCount: 'available stories',
    moreNews: 'Latest News by Sport',
    allShownAbove: 'All stories matching this filter are highlighted above.',
    videoSectionTitle: 'Video News',
    modalitiesDirectory: 'All Sports',
    modalitiesDirectorySub: 'International coverage across 12 sports and push alerts',
    toggleAlertsFor: 'Toggle notifications for',
    manageNotificationsBtn: 'Manage Notifications & Favorites',
    noLiveTelemetryNotice:
      'Numeric live scoreboards and standings require a dedicated sports telemetry API. Below are verified journalistic news stories covering matches, reported results, schedules and transfers.',
    archiveFallbackNotice:
      'Including archived stories to guarantee continuous coverage for this filter.',
    viewFullArchive: 'View full archive',
    rateLimitErrorNotice:
      'Temporary API rate limit reached. Showing archived sports news while waiting for the next update.',
    retryBtn: 'Try again',
    emptyTitle: 'No news available for this filter',
    emptySubtitle:
      'We never fabricate articles or scores when recent data is unavailable. Try another filter or refresh the feed.',
    clearFilters: 'Clear filters',
    loadingAria: 'Loading news',
    serverError: 'Error communicating with the server.',
    refreshError: 'Error refreshing news.',
    installApp: 'Install App',
    installIos: 'Install on iPhone',
    iosInstallTitle: 'Install ArenaPress on iOS',
    iosStep1: 'Tap the Share button in the Safari bottom bar.',
    iosStep2: 'Scroll down and tap Add to Home Screen.',
    iosStep3: 'Confirm the name ArenaPress and tap Add.',
    gotIt: 'Got it',
    footerTagline: 'Real-time international sports news platform',
    closeModalAria: 'Close article',
    closeToastAria: 'Close alert',
    translatingLabel: 'Translating...',
    translatedTag: 'Translated',
    viewOriginal: 'View original',
    viewTranslated: 'View translation',
    followCompetition: 'Follow',
    activeAlertCompetition: 'Alert active',
    profileTitle: 'Profile & Preferences',
    profileSubtitle:
      'Manage sports alerts, favorites, reading history, language, and Play Store / AdMob status.',
    favoritesTab: 'Favorites',
    historyTab: 'History',
    notificationsTab: 'Notifications',
    settingsTab: 'App & AdMob',
    pushTitle: 'Real-Time Push Alerts',
    pushGrantedDesc:
      'Browser notifications active. You will receive alerts for your favorite sports even in the background.',
    pushDeniedDesc:
      'Browser permission blocked. Alerts remain available in the inbox below.',
    pushDefaultDesc:
      'Enable browser notifications to receive instant alerts for goals, match kickoffs, and breaking news.',
    enableBrowserPush: 'Enable browser notifications',
    testAlertBtn: 'Test alert with current story',
    triggerTypesTitle: 'Sports Alert Types',
    enableSystem: 'Enable system',
    triggerGoalsResults: 'Goals & Results',
    triggerBreakingNews: 'Breaking News',
    triggerMatchStart: 'Match Kickoff',
    subtleSoundLabel: 'Subtle sound cue for alerts',
    favoriteModalitiesTitle: 'Favorite Sports (12)',
    unselectAll: 'Unselect all',
    selectAll: 'Select all',
    followedKeywordsTitle: 'Followed Teams, Players & Competitions',
    keywordPlaceholder: 'E.g., Real Madrid, Petro de Luanda, Lakers, Alcaraz...',
    followBtn: 'Follow',
    alertsInboxTitle: 'Received Alerts',
    markAllRead: 'Mark all read',
    clearBtn: 'Clear',
    alertsEmpty: 'No alerts received in this session yet. Use the test button to preview.',
    favoritesEmptyTitle: 'No saved favorite stories',
    favoritesEmptyDesc: 'Save any sports story to quickly revisit it later.',
    historyTitle: 'Reading History',
    clearHistory: 'Clear history',
    historyEmptyTitle: 'Your reading history is empty',
    historyEmptyDesc: 'Stories you open to read are automatically logged here.',
    readPrefix: 'Read',
    uiLanguageTitle: 'Interface Language',
    autoLanguageOption: 'Automatic (Device/Timezone)',
    autoLanguageActiveHint: 'Automatically detected from your device/timezone',
    playStorePrepTitle: 'Google Play Store Readiness (PWA / TWA)',
    pwaManifestActive: 'Web App Manifest (`ArenaPress`) and offline Service Worker active',
    pwaIconsReady: 'PNG 192x192, 512x512, maskable, and Apple Touch icons configured',
    twaAssetlinksReady: '`/.well-known/assetlinks.json` template ready for SHA-256 TWA signing',
    androidBackendTitle: 'Backend Server for Android APK (Capacitor)',
    androidNativeLabel: 'Native Android',
    webBrowserLabel: 'Web Browser',
    androidBackendHelp:
      'When building the APK in Android Studio, enter here (or in VITE_API_BASE_URL) the HTTPS URL of your published server.',
    saveUrlBtn: 'Save URL',
    savedLabel: 'Saved',
    adMobTitle: 'Google AdMob Validation',
    adMobNoticeTitle: 'Provided Identifier Check',
    adMobNoticeBody:
      'The code pub_1879d17795b24cc2b5e296f76bf52b27 is a NewsData.io API key (kept strictly on the server). Official Google AdMob IDs follow ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY (App ID) and ca-app-pub-XXXXXXXXXXXXXXXX/ZZZZZZZZZZ (Ad Unit).',
    statusValid: 'Valid',
    statusInvalidFormat: 'Invalid format',
    statusNotConfigured: 'Not configured',
    adBannerLabel: 'Advertisement · Google AdMob',
    subCompetitions: {
      all: 'All competitions',
      ucl: 'UEFA Champions League',
      premier: 'Premier League',
      laliga: 'La Liga',
      seriea: 'Serie A',
      bundesliga: 'Bundesliga',
      ligue1: 'Ligue 1',
      palop: 'Africa & PALOP (Angola, Moz, CV, STP, SA)',
      mundial: 'World Cup & National Teams',
      transfers: 'Transfers',
      nba: 'NBA',
      wnba: 'WNBA',
      intl: 'International & EuroLeague',
      atp: 'ATP Tour',
      wta: 'WTA Tour',
      slams: 'Grand Slams & Rankings',
      clubs: 'Clubs & National Leagues',
    },
  },
  fr: {
    navHome: 'Accueil',
    navFootball: 'Football',
    navBasketball: 'Basket-ball',
    navTennis: 'Tennis',
    navHandball: 'Handball',
    navProfile: 'Profil',
    mainNavAria: 'Navigation principale',
    bottomNavAria: 'Menu inférieur',
    liveConnected: 'En direct',
    reconnecting: 'Connexion...',
    offlineBadge: 'Mode hors ligne — articles en cache',
    updatedAt: 'Mis à jour à',
    searchPlaceholder: 'Rechercher équipe, joueur, pays ou compétition...',
    filterDateAria: 'Filtrer par date',
    sortNewsAria: 'Trier les actualités',
    feedLanguageAria: 'Langue des articles',
    allSources: 'Tous',
    sortRecent: 'Plus récents',
    sortRelevance: 'Pertinence',
    dateAll: 'Toutes dates',
    date24h: 'Dernières 24h',
    date7d: '7 derniers jours',
    refreshNow: 'Actualiser',
    refreshing: 'Mise à jour...',
    lightMode: 'Mode Clair',
    darkMode: 'Mode Sombre',
    allModalities: 'Tous (12)',
    videoOnly: 'Vidéos',
    videoBadge: 'Vidéo',
    watchVideo: 'Regarder la vidéo',
    playVideo: 'Lire',
    seeAllVideos: 'Voir toutes les vidéos',
    videoQualityLabel: 'Qualité',
    videoQualityAuto: 'Auto (HD Max)',
    theaterMode: 'Mode Cinéma',
    normalView: 'Vue normale',
    openVideoOriginal: 'Ouvrir le lecteur',
    readArticle: 'Lire l’article',
    readSource: 'Source originale',
    saveFavorite: 'Enregistrer',
    savedFavorite: 'Enregistré',
    removeFavoriteAria: 'Retirer des favoris',
    shareWhatsApp: 'WhatsApp',
    shareMore: 'Partager',
    copyLink: 'Copier le lien',
    linkCopied: 'Lien copié',
    leadStories: 'À la Une Internationale',
    articlesCountLabel: 'articles',
    availableNewsCount: 'articles disponibles',
    moreNews: 'Dernières Actualités par Sport',
    allShownAbove: 'Toutes les actualités de ce filtre sont affichées ci-dessus.',
    videoSectionTitle: 'Actualités en Vidéo',
    modalitiesDirectory: 'Toutes les Disciplines',
    modalitiesDirectorySub: 'Couverture internationale sur 12 sports et alertes push',
    toggleAlertsFor: 'Activer/désactiver les alertes pour',
    manageNotificationsBtn: 'Gérer Notifications & Favoris',
    noLiveTelemetryNotice:
      'Les scores numériques en direct nécessitent une API de télémétrie sportive dédiée. Retrouvez ci-dessous des dépêches réelles et vérifiées sur les matchs, résultats, calendriers et transferts.',
    archiveFallbackNotice:
      'Inclusion d’articles archivés pour assurer une couverture continue sur ce filtre.',
    viewFullArchive: 'Voir toutes les archives',
    rateLimitErrorNotice:
      'Limite temporaire atteinte. Affichage des articles archivés en attendant la prochaine mise à jour.',
    retryBtn: 'Réessayer',
    emptyTitle: 'Aucune actualité disponible pour ce filtre',
    emptySubtitle:
      'Nous n’inventons jamais de résultats ni d’articles. Modifiez les filtres ou actualisez le flux.',
    clearFilters: 'Réinitialiser',
    loadingAria: 'Chargement des actualités',
    serverError: 'Erreur de communication avec le serveur.',
    refreshError: 'Erreur lors de la mise à jour.',
    installApp: 'Installer l’app',
    installIos: 'Installer sur iPhone',
    iosInstallTitle: 'Installer ArenaPress sur iOS',
    iosStep1: 'Appuyez sur Partager dans la barre inférieure de Safari.',
    iosStep2: 'Faites défiler et appuyez sur Sur l’écran d’accueil.',
    iosStep3: 'Confirmez le nom ArenaPress et appuyez sur Ajouter.',
    gotIt: 'Compris',
    footerTagline: 'Plateforme internationale d’actualités sportives en temps réel',
    closeModalAria: 'Fermer l’article',
    closeToastAria: 'Fermer la notification',
    translatingLabel: 'Traduction...',
    translatedTag: 'Traduit',
    viewOriginal: 'Voir l’original',
    viewTranslated: 'Voir la traduction',
    followCompetition: 'Suivre',
    activeAlertCompetition: 'Alerte active',
    profileTitle: 'Profil & Préférences',
    profileSubtitle:
      'Gérez vos alertes sportives, favoris, historique de lecture, langue et statut Play Store / AdMob.',
    favoritesTab: 'Favoris',
    historyTab: 'Historique',
    notificationsTab: 'Notifications',
    settingsTab: 'App & AdMob',
    pushTitle: 'Alertes Push en Temps Réel',
    pushGrantedDesc:
      'Notifications du navigateur actives. Vous recevrez les alertes de vos sports favoris en arrière-plan.',
    pushDeniedDesc:
      'Permission bloquée dans le navigateur. Les alertes restent consultables ci-dessous.',
    pushDefaultDesc:
      'Activez les notifications pour recevoir les alertes de buts, débuts de matchs et infos urgentes.',
    enableBrowserPush: 'Activer les notifications',
    testAlertBtn: 'Tester l’alerte avec un article',
    triggerTypesTitle: 'Types d’Alertes Sportives',
    enableSystem: 'Activer le système',
    triggerGoalsResults: 'Buts et Résultats',
    triggerBreakingNews: 'Infos Importantes',
    triggerMatchStart: 'Début des Matchs',
    subtleSoundLabel: 'Son discret lors des alertes',
    favoriteModalitiesTitle: 'Disciplines Favorites (12)',
    unselectAll: 'Tout désélectionner',
    selectAll: 'Tout sélectionner',
    followedKeywordsTitle: 'Équipes, Joueurs et Compétitions Suivis',
    keywordPlaceholder: 'Ex : Real Madrid, Petro de Luanda, Lakers, Alcaraz...',
    followBtn: 'Suivre',
    alertsInboxTitle: 'Alertes Reçues',
    markAllRead: 'Tout marquer lu',
    clearBtn: 'Effacer',
    alertsEmpty: 'Aucune alerte reçue pour cette session. Utilisez le bouton test pour essayer.',
    favoritesEmptyTitle: 'Aucun article enregistré en favori',
    favoritesEmptyDesc: 'Enregistrez n’importe quel article pour le retrouver rapidement.',
    historyTitle: 'Historique de Lecture',
    clearHistory: 'Effacer l’historique',
    historyEmptyTitle: 'Votre historique de lecture est vide',
    historyEmptyDesc: 'Les articles que vous ouvrez sont enregistrés ici automatiquement.',
    readPrefix: 'Lu',
    uiLanguageTitle: 'Langue de l’Interface',
    autoLanguageOption: 'Automatique (Appareil/Fuseau)',
    autoLanguageActiveHint: 'Détectée automatiquement via votre appareil/fuseau horaire',
    playStorePrepTitle: 'Préparation Google Play Store (PWA / TWA)',
    pwaManifestActive: 'Web App Manifest (`ArenaPress`) et Service Worker hors ligne actifs',
    pwaIconsReady: 'Icônes PNG 192x192, 512x512, maskable et Apple Touch configurées',
    twaAssetlinksReady: 'Modèle `/.well-known/assetlinks.json` prêt pour signature SHA-256 TWA',
    androidBackendTitle: 'Serveur Backend pour APK Android (Capacitor)',
    androidNativeLabel: 'Android Natif',
    webBrowserLabel: 'Navigateur Web',
    androidBackendHelp:
      'Lors de la compilation APK sur Android Studio, saisissez ici l’URL HTTPS de votre serveur publié.',
    saveUrlBtn: 'Enregistrer',
    savedLabel: 'Enregistré',
    adMobTitle: 'Validation Google AdMob',
    adMobNoticeTitle: 'Vérification de l’identifiant fourni',
    adMobNoticeBody:
      'Le code pub_1879d17795b24cc2b5e296f76bf52b27 correspond à une clé API NewsData.io (conservée uniquement sur le serveur). Les identifiants Google AdMob officiels suivent ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY et ca-app-pub-XXXXXXXXXXXXXXXX/ZZZZZZZZZZ.',
    statusValid: 'Valide',
    statusInvalidFormat: 'Format invalide',
    statusNotConfigured: 'Non configuré',
    adBannerLabel: 'Publicité · Google AdMob',
    subCompetitions: {
      all: 'Toutes les compétitions',
      ucl: 'UEFA Champions League',
      premier: 'Premier League',
      laliga: 'La Liga',
      seriea: 'Serie A',
      bundesliga: 'Bundesliga',
      ligue1: 'Ligue 1',
      palop: 'Afrique & PALOP (Angola, Moz, CV, STP, SA)',
      mundial: 'Coupe du Monde & Sélections',
      transfers: 'Transferts',
      nba: 'NBA',
      wnba: 'WNBA',
      intl: 'Euroligue & International',
      atp: 'ATP Tour',
      wta: 'WTA Tour',
      slams: 'Grand Chelem & Classements',
      clubs: 'Clubs & Championnats Nationaux',
    },
  },
  es: {
    navHome: 'Inicio',
    navFootball: 'Fútbol',
    navBasketball: 'Baloncesto',
    navTennis: 'Tenis',
    navHandball: 'Balonmano',
    navProfile: 'Perfil',
    mainNavAria: 'Navegación principal',
    bottomNavAria: 'Menú inferior',
    liveConnected: 'En directo',
    reconnecting: 'Conectando...',
    offlineBadge: 'Modo sin conexión — mostrando caché',
    updatedAt: 'Actualizado a las',
    searchPlaceholder: 'Buscar equipo, jugador, país o competición...',
    filterDateAria: 'Filtrar por fecha',
    sortNewsAria: 'Ordenar noticias',
    feedLanguageAria: 'Idioma de origen de noticias',
    allSources: 'Todos',
    sortRecent: 'Más recientes',
    sortRelevance: 'Relevancia',
    dateAll: 'Cualquier fecha',
    date24h: 'Últimas 24h',
    date7d: 'Últimos 7 días',
    refreshNow: 'Actualizar',
    refreshing: 'Actualizando...',
    lightMode: 'Modo Claro',
    darkMode: 'Modo Oscuro',
    allModalities: 'Todas (12)',
    videoOnly: 'Vídeos',
    videoBadge: 'Vídeo',
    watchVideo: 'Ver vídeo',
    playVideo: 'Reproducir',
    seeAllVideos: 'Ver todos los vídeos',
    videoQualityLabel: 'Calidad',
    videoQualityAuto: 'Auto (Máx. HD)',
    theaterMode: 'Modo Cine HD',
    normalView: 'Vista normal',
    openVideoOriginal: 'Abrir reproductor',
    readArticle: 'Leer noticia',
    readSource: 'Fuente original',
    saveFavorite: 'Guardar',
    savedFavorite: 'Guardado',
    removeFavoriteAria: 'Quitar favorito',
    shareWhatsApp: 'WhatsApp',
    shareMore: 'Compartir',
    copyLink: 'Copiar enlace',
    linkCopied: 'Enlace copiado',
    leadStories: 'Titulares Internacionales',
    articlesCountLabel: 'artículos',
    availableNewsCount: 'noticias disponibles',
    moreNews: 'Últimas Noticias por Deporte',
    allShownAbove: 'Todas las noticias de este filtro están destacadas arriba.',
    videoSectionTitle: 'Noticias en Vídeo',
    modalitiesDirectory: 'Todos los Deportes',
    modalitiesDirectorySub: 'Cobertura internacional en 12 disciplinas y alertas push',
    toggleAlertsFor: 'Alternar alertas para',
    manageNotificationsBtn: 'Gestionar Notificaciones y Favoritos',
    noLiveTelemetryNotice:
      'Los marcadores numéricos en vivo requieren una API deportiva dedicada. Abajo mostramos noticias periodísticas reales sobre partidos, resultados, calendarios y fichajes.',
    archiveFallbackNotice:
      'Incluyendo noticias anteriores del archivo deportivo para garantizar cobertura continua en este filtro.',
    viewFullArchive: 'Ver todo el archivo',
    rateLimitErrorNotice:
      'Límite temporal alcanzado. Mostrando noticias archivadas mientras espera nueva actualización.',
    retryBtn: 'Reintentar',
    emptyTitle: 'No hay noticias para este filtro',
    emptySubtitle:
      'Nunca inventamos resultados ni noticias. Pruebe otro filtro o actualice el feed.',
    clearFilters: 'Limpiar filtros',
    loadingAria: 'Cargando noticias',
    serverError: 'Error al comunicar con el servidor.',
    refreshError: 'Error al actualizar noticias.',
    installApp: 'Instalar App',
    installIos: 'Instalar en iPhone',
    iosInstallTitle: 'Instalar ArenaPress en iOS',
    iosStep1: 'Toca el botón Compartir en la barra inferior de Safari.',
    iosStep2: 'Desliza y toca Añadir a pantalla de inicio.',
    iosStep3: 'Confirma el nombre ArenaPress y toca Añadir.',
    gotIt: 'Entendido',
    footerTagline: 'Plataforma internacional de noticias deportivas en tiempo real',
    closeModalAria: 'Cerrar lectura',
    closeToastAria: 'Cerrar aviso',
    translatingLabel: 'Traduciendo...',
    translatedTag: 'Traducido',
    viewOriginal: 'Ver original',
    viewTranslated: 'Ver traducción',
    followCompetition: 'Seguir',
    activeAlertCompetition: 'Alerta activa',
    profileTitle: 'Perfil y Preferencias',
    profileSubtitle:
      'Gestiona alertas deportivas, favoritos, historial de lectura, idioma y estado Play Store / AdMob.',
    favoritesTab: 'Favoritos',
    historyTab: 'Historial',
    notificationsTab: 'Notificaciones',
    settingsTab: 'App y AdMob',
    pushTitle: 'Alertas Push en Tiempo Real',
    pushGrantedDesc:
      'Notificaciones activas. Recibirás alertas de tus deportes favoritos incluso en segundo plano.',
    pushDeniedDesc:
      'Permiso bloqueado en el navegador. Las alertas siguen disponibles abajo.',
    pushDefaultDesc:
      'Activa las notificaciones para recibir alertas inmediatas de goles, inicio de partidos y noticias urgentes.',
    enableBrowserPush: 'Activar notificaciones',
    testAlertBtn: 'Probar alerta con noticia actual',
    triggerTypesTitle: 'Tipos de Alerta Deportiva',
    enableSystem: 'Activar sistema',
    triggerGoalsResults: 'Goles y Resultados',
    triggerBreakingNews: 'Noticias Importantes',
    triggerMatchStart: 'Inicio de Partidos',
    subtleSoundLabel: 'Tono discreto en las alertas',
    favoriteModalitiesTitle: 'Deportes Favoritos (12)',
    unselectAll: 'Desmarcar todos',
    selectAll: 'Seleccionar todos',
    followedKeywordsTitle: 'Equipos, Jugadores y Competiciones Seguidos',
    keywordPlaceholder: 'Ej.: Real Madrid, Barcelona, Lakers, Alcaraz...',
    followBtn: 'Seguir',
    alertsInboxTitle: 'Alertas Recibidas',
    markAllRead: 'Marcar leídos',
    clearBtn: 'Limpiar',
    alertsEmpty: 'Aún no hay alertas en esta sesión. Usa el botón de prueba para validar.',
    favoritesEmptyTitle: 'No hay noticias guardadas en favoritos',
    favoritesEmptyDesc: 'Guarda cualquier noticia deportiva para consultarla más tarde.',
    historyTitle: 'Historial de Lectura',
    clearHistory: 'Limpiar historial',
    historyEmptyTitle: 'Tu historial de lectura está vacío',
    historyEmptyDesc: 'Las noticias que abras quedarán registradas aquí automáticamente.',
    readPrefix: 'Leída',
    uiLanguageTitle: 'Idioma de la Interfaz',
    autoLanguageOption: 'Automático (Dispositivo/Zona)',
    autoLanguageActiveHint: 'Detectado automáticamente según tu dispositivo/zona horaria',
    playStorePrepTitle: 'Preparación Google Play Store (PWA / TWA)',
    pwaManifestActive: 'Web App Manifest (`ArenaPress`) y Service Worker sin conexión activos',
    pwaIconsReady: 'Iconos PNG 192x192, 512x512, maskable y Apple Touch configurados',
    twaAssetlinksReady: 'Plantilla `/.well-known/assetlinks.json` lista para firma SHA-256 TWA',
    androidBackendTitle: 'Servidor Backend para APK Android (Capacitor)',
    androidNativeLabel: 'Android Nativo',
    webBrowserLabel: 'Navegador Web',
    androidBackendHelp:
      'Al generar el APK en Android Studio, indica aquí la URL HTTPS de tu servidor publicado.',
    saveUrlBtn: 'Guardar URL',
    savedLabel: 'Guardado',
    adMobTitle: 'Validación Google AdMob',
    adMobNoticeTitle: 'Verificación del identificador',
    adMobNoticeBody:
      'El código pub_1879d17795b24cc2b5e296f76bf52b27 es una clave de API NewsData.io (solo servidor). Los IDs oficiales de Google AdMob siguen los formatos ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY y ca-app-pub-XXXXXXXXXXXXXXXX/ZZZZZZZZZZ.',
    statusValid: 'Válido',
    statusInvalidFormat: 'Formato inválido',
    statusNotConfigured: 'No configurado',
    adBannerLabel: 'Publicidad · Google AdMob',
    subCompetitions: {
      all: 'Todas las competiciones',
      ucl: 'UEFA Champions League',
      premier: 'Premier League',
      laliga: 'La Liga',
      seriea: 'Serie A',
      bundesliga: 'Bundesliga',
      ligue1: 'Ligue 1',
      palop: 'África y PALOP (Angola, Moz, CV, STP, SA)',
      mundial: 'Mundial y Selecciones',
      transfers: 'Fichajes',
      nba: 'NBA',
      wnba: 'WNBA',
      intl: 'Euroliga y Ligas Internacionales',
      atp: 'ATP Tour',
      wta: 'WTA Tour',
      slams: 'Grand Slams y Rankings',
      clubs: 'Clubes y Ligas Nacionales',
    },
  },
};
