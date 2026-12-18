import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpDown,
  Bell,
  BellOff,
  Bookmark,
  Calendar,
  Info,
  MessageCircle,
  Moon,
  Play,
  Radio,
  RefreshCw,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { AdMobBannerSlot } from './components/AdMobBannerSlot.tsx';
import { ArticleImage } from './components/ArticleImage.tsx';
import { ArticleModal } from './components/ArticleModal.tsx';
import { BottomNav } from './components/BottomNav.tsx';
import { Header, type AppTab } from './components/Header.tsx';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallBanner.tsx';
import { ProfileView, type ReadHistoryItem } from './components/ProfileView.tsx';
import {
  loadLanguagePreference,
  resolveEffectiveLanguage,
  saveLanguagePreference,
  type LanguagePreference,
} from './i18n/index.ts';
import {
  MODALITIES,
  MODALITY_MAP,
  PRIORITY_COMPETITIONS,
  type AdMobConfigStatus,
  type ModalityId,
  type NewsArticle,
  type NewsFeedResponse,
  type PushAlertLog,
  type PushPreferences,
  type SortMode,
  type SupportedLanguage,
} from './shared/types.ts';
import { formatClockTime, formatRelativeTime } from './utils/formatters.ts';
import { apiUrl } from './utils/apiClient.ts';
import {
  addMediaQueryListener,
  browserFeatures,
  fetchWithTimeout,
  safeDateParse,
  safeMatchMedia,
  safeStorage,
} from './utils/browserCompat.ts';
import { UI_STRINGS } from './utils/i18n.ts';
import { getEnhancedVideoPoster } from './utils/videoUtils.ts';
import {
  getTranslationCacheKey,
  loadCachedTranslations,
  requestBatchTranslation,
  saveCachedTranslations,
  type TranslatedText,
} from './utils/translationClient.ts';
import {
  dispatchBrowserPush,
  loadAlertLogs,
  loadPushPreferences,
  loadSeenAlertIds,
  matchArticleToPreferences,
  playSubtleAlertTone,
  registerNotificationWorker,
  requestBrowserPushPermission,
  saveAlertLogs,
  savePushPreferences,
  saveSeenAlertIds,
} from './utils/pushNotifications.ts';

const SAVED_STORAGE_KEY = 'sportsnewsia_saved_v2';
const HISTORY_STORAGE_KEY = 'sportsnewsia_history_v2';
const THEME_STORAGE_KEY = 'sportsnewsia_theme_v2';
const FEED_CACHE_STORAGE_KEY = 'sportsnewsia_feed_cache_v1';

function loadCachedArticles(): NewsArticle[] {
  try {
    const raw = safeStorage.getItem(FEED_CACHE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as NewsArticle[]) : [];
  } catch {
    return [];
  }
}

interface ToastNotification {
  id: string;
  article: NewsArticle;
  reason: string;
}

export default function App() {
  const initialCached = useMemo(() => loadCachedArticles(), []);
  const [articles, setArticles] = useState<NewsArticle[]>(initialCached);
  const [loading, setLoading] = useState(initialCached.length === 0);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [rateLimited, setRateLimited] = useState(false);
  const [serverArchiveFallback, setServerArchiveFallback] = useState(false);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<string>(new Date().toISOString());
  const [adMobStatus, setAdMobStatus] = useState<AdMobConfigStatus | null>(null);

  // Navigation & Filters (supports ?modality=... for search-indexed deep links)
  const initialModalityParam = useMemo(() => {
    try {
      const m = new URLSearchParams(window.location.search).get('modality');
      if (m && m in MODALITY_MAP) return m as ModalityId;
    } catch {
      // Ignore
    }
    return null;
  }, []);

  const [activeTab, setActiveTab] = useState<AppTab>(() => {
    if (
      initialModalityParam === 'futebol' ||
      initialModalityParam === 'basquetebol' ||
      initialModalityParam === 'tenis' ||
      initialModalityParam === 'andebol'
    ) {
      return initialModalityParam;
    }
    return 'home';
  });
  const [homeModality, setHomeModality] = useState<'all' | ModalityId>(() =>
    initialModalityParam &&
    initialModalityParam !== 'futebol' &&
    initialModalityParam !== 'basquetebol' &&
    initialModalityParam !== 'tenis' &&
    initialModalityParam !== 'andebol'
      ? initialModalityParam
      : 'all'
  );
  const [videoOnly, setVideoOnly] = useState(false);
  const [subCompetition, setSubCompetition] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [feedLanguageFilter, setFeedLanguageFilter] = useState<'all' | SupportedLanguage>('all');
  const [sortMode, setSortMode] = useState<SortMode>('recent');
  const [dateWindow, setDateWindow] = useState<'all' | '24h' | '7d'>('all');

  // UI Language preference ('auto' | 'pt' | 'en' | 'fr' | 'es')
  const [langPref, setLangPref] = useState<LanguagePreference>(() => loadLanguagePreference());
  const { language: uiLanguage, source: detectionSource } = useMemo(
    () => resolveEffectiveLanguage(langPref),
    [langPref]
  );

  const handleChangeLanguagePref = useCallback((nextPref: LanguagePreference) => {
    setLangPref(nextPref);
    saveLanguagePreference(nextPref);
  }, []);

  // Client translation state & per-article original view toggles
  const [translations, setTranslations] = useState<Record<string, TranslatedText>>(() =>
    loadCachedTranslations()
  );
  const [translatingKeys, setTranslatingKeys] = useState<Set<string>>(() => new Set());
  const [showOriginalIds, setShowOriginalIds] = useState<Set<string>>(() => new Set());
  const attemptedTranslationKeysRef = useRef<Set<string>>(new Set());

  const toggleShowOriginal = useCallback((articleId: string) => {
    setShowOriginalIds((prev) => {
      const next = new Set(prev);
      if (next.has(articleId)) {
        next.delete(articleId);
      } else {
        next.add(articleId);
      }
      return next;
    });
  }, []);

  // Stream status
  const [streamStatus, setStreamStatus] = useState<'connected' | 'reconnecting'>('reconnecting');

  // Theme (Light/Dark) with OS preference tracking when not manually overridden
  const [hasManualTheme, setHasManualTheme] = useState<boolean>(() => {
    const saved = safeStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'dark' || saved === 'light';
  });
  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = safeStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return Boolean(safeMatchMedia('(prefers-color-scheme: dark)')?.matches);
  });

  const handleToggleTheme = useCallback(() => {
    setHasManualTheme(true);
    setIsDark((prev) => {
      const next = !prev;
      safeStorage.setItem(THEME_STORAGE_KEY, next ? 'dark' : 'light');
      return next;
    });
  }, []);

  // Saved Favorites & Reading History
  const [savedArticles, setSavedArticles] = useState<NewsArticle[]>(() => {
    try {
      const raw = safeStorage.getItem(SAVED_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as NewsArticle[]) : [];
    } catch {
      return [];
    }
  });

  const [readHistory, setReadHistory] = useState<ReadHistoryItem[]>(() => {
    try {
      const raw = safeStorage.getItem(HISTORY_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as ReadHistoryItem[]) : [];
    } catch {
      return [];
    }
  });

  // Active Article Modal
  const [activeArticle, setActiveArticle] = useState<NewsArticle | null>(null);
  const closedByPopStateRef = useRef(false);

  // Personalized Push Notifications
  const [pushPrefs, setPushPrefs] = useState<PushPreferences>(() => loadPushPreferences());
  const [alertLogs, setAlertLogs] = useState<PushAlertLog[]>(() => loadAlertLogs());
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission | 'unsupported'>(
    () => {
      try {
        return !browserFeatures.hasNotifications() ? 'unsupported' : Notification.permission;
      } catch {
        return 'unsupported';
      }
    }
  );
  const [toast, setToast] = useState<ToastNotification | null>(null);

  const pushPrefsRef = useRef(pushPrefs);
  pushPrefsRef.current = pushPrefs;
  const seenAlertIdsRef = useRef<Set<string>>(loadSeenAlertIds());
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const t = UI_STRINGS[uiLanguage];

  // Sync dark class & watch OS prefers-color-scheme changes if user hasn't picked manually
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  useEffect(() => {
    if (hasManualTheme) return;
    const mq = safeMatchMedia('(prefers-color-scheme: dark)');
    return addMediaQueryListener(mq, (e) => {
      setIsDark(e.matches);
    });
  }, [hasManualTheme]);

  // Sync html lang attribute dynamically
  useEffect(() => {
    try {
      document.documentElement.lang = uiLanguage;
    } catch {
      // Ignore
    }
  }, [uiLanguage]);

  // Persist Favorites & History via safeStorage
  useEffect(() => {
    try {
      safeStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedArticles));
    } catch {
      // Ignore
    }
  }, [savedArticles]);

  useEffect(() => {
    try {
      safeStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(readHistory.slice(0, 60)));
    } catch {
      // Ignore
    }
  }, [readHistory]);

  // Debounce search query for server query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 450);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Register Service Worker, sync canonical URL, & fetch public /api/config (AdMob status)
  useEffect(() => {
    try {
      const canonicalHref = `${window.location.origin}${window.location.pathname}`;
      let canonicalEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (canonicalEl) {
        canonicalEl.href = canonicalHref;
      }
      let ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
      if (!ogUrl) {
        ogUrl = document.createElement('meta');
        ogUrl.setAttribute('property', 'og:url');
        document.head.appendChild(ogUrl);
      }
      ogUrl.content = canonicalHref;
    } catch {
      // Ignore DOM restrictions
    }

    void registerNotificationWorker();
    void fetchWithTimeout(apiUrl('/api/config'), {}, 10_000)
      .then((res) => (res.ok ? res.json() : null))
      .then((cfg) => {
        if (cfg?.adMob) setAdMobStatus(cfg.adMob as AdMobConfigStatus);
      })
      .catch(() => undefined);

    if (browserFeatures.hasServiceWorker()) {
      const handleMsg = (event: MessageEvent) => {
        if (event.data?.type === 'OPEN_ARTICLE' && event.data?.url) {
          try {
            const a = document.createElement('a');
            a.href = String(event.data.url);
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
          } catch {
            // Ignore navigation restriction
          }
        }
      };
      navigator.serviceWorker.addEventListener('message', handleMsg);
      return () => navigator.serviceWorker.removeEventListener('message', handleMsg);
    }
  }, []);

  // Support Android hardware Back button / browser Back to close article modal without orphan history entries
  useEffect(() => {
    if (!activeArticle) return;
    closedByPopStateRef.current = false;
    try {
      window.history.pushState({ modal: 'article' }, '');
    } catch {
      return;
    }

    const onPopState = () => {
      closedByPopStateRef.current = true;
      setActiveArticle(null);
    };
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      if (!closedByPopStateRef.current) {
        try {
          const state = window.history.state as { modal?: string } | null;
          if (state?.modal === 'article') {
            window.history.back();
          }
        } catch {
          // Ignore history restriction
        }
      }
    };
  }, [activeArticle]);

  const showToast = useCallback((article: NewsArticle, reason: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ id: `${article.id}-${Date.now()}`, article, reason });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 5500);
  }, []);

  const triggerAlertForArticle = useCallback(
    async (article: NewsArticle, reason: string, isTest = false) => {
      if (!isTest && seenAlertIdsRef.current.has(article.id)) return;
      if (!isTest) {
        seenAlertIdsRef.current.add(article.id);
        saveSeenAlertIds(seenAlertIdsRef.current);
      }

      const logEntry: PushAlertLog = {
        id: `${article.id}-${Date.now()}`,
        article,
        matchedReason: isTest ? `Teste · ${reason}` : reason,
        triggeredAt: new Date().toISOString(),
        read: false,
      };

      setAlertLogs((prev) => {
        const next = [logEntry, ...prev].slice(0, 60);
        saveAlertLogs(next);
        return next;
      });

      showToast(article, isTest ? `Teste · ${reason}` : reason);

      if (pushPrefsRef.current.soundEnabled) {
        playSubtleAlertTone();
      }

      await dispatchBrowserPush(article, reason, uiLanguage);
    },
    [showToast, uiLanguage]
  );

  // Determine effective modality requested
  const effectiveModality: 'all' | ModalityId =
    activeTab === 'futebol' ||
    activeTab === 'basquetebol' ||
    activeTab === 'tenis' ||
    activeTab === 'andebol'
      ? activeTab
      : activeTab === 'home'
        ? homeModality
        : 'all';

  // Fetch feed from server proxy
  const fetchFeed = useCallback(
    async (modalityParam: 'all' | ModalityId, searchParam: string, onlyVideos: boolean) => {
      try {
        setErrorMsg(null);
        const params = new URLSearchParams();
        if (modalityParam !== 'all') params.set('modality', modalityParam);
        if (searchParam.length >= 3) params.set('search', searchParam);
        if (onlyVideos) params.set('videoOnly', 'true');

        const queryStr = params.toString();
        const endpoint = apiUrl(queryStr ? `/api/news?${queryStr}` : '/api/news');

        const res = await fetchWithTimeout(endpoint, {}, 15_000);
        if (!res.ok) throw new Error(t.serverError);
        const data = (await res.json()) as NewsFeedResponse;

        setArticles((prev) => {
          const merged = (() => {
            if (prev.length === 0) return data.articles;
            const map = new Map(prev.map((a) => [a.id, a]));
            for (const item of data.articles) {
              map.set(item.id, item);
            }
            return Array.from(map.values()).sort(
              (a, b) => (safeDateParse(b.pubDate) || 0) - (safeDateParse(a.pubDate) || 0)
            );
          })();
          try {
            safeStorage.setItem(FEED_CACHE_STORAGE_KEY, JSON.stringify(merged.slice(0, 180)));
          } catch {
            // Ignore quota errors
          }
          return merged;
        });
        setLastUpdatedAt(data.lastUpdatedAt);
        setRateLimited(Boolean(data.rateLimited));
        setServerArchiveFallback(Boolean(data.archiveFallbackUsed));
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : t.serverError);
      } finally {
        setLoading(false);
      }
    },
    [t.serverError]
  );

  useEffect(() => {
    void fetchFeed(effectiveModality, debouncedSearch, videoOnly);
  }, [fetchFeed, effectiveModality, debouncedSearch, videoOnly]);

  // Real-time SSE connection + background resume & polling fallback for Safari/iOS/Samsung/Firefox
  useEffect(() => {
    let eventSource: EventSource | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

    const connect = () => {
      if (!browserFeatures.hasEventSource()) {
        setStreamStatus('reconnecting');
        return;
      }
      try {
        eventSource?.close();
        eventSource = new EventSource(apiUrl('/api/stream'));

        eventSource.addEventListener('connected', () => {
          setStreamStatus('connected');
        });

        eventSource.addEventListener('news_update', (event) => {
          try {
            const payload = JSON.parse((event as MessageEvent).data) as {
              articles: NewsArticle[];
              timestamp: string;
            };
            if (!Array.isArray(payload.articles) || payload.articles.length === 0) return;

            setLastUpdatedAt(payload.timestamp);
            setArticles((prev) => {
              const existingIds = new Set(prev.map((a) => a.id));
              const fresh = payload.articles.filter((a) => !existingIds.has(a.id));
              if (fresh.length === 0) return prev;
              const next = [...fresh, ...prev].sort(
                (a, b) => (safeDateParse(b.pubDate) || 0) - (safeDateParse(a.pubDate) || 0)
              );
              try {
                safeStorage.setItem(FEED_CACHE_STORAGE_KEY, JSON.stringify(next.slice(0, 180)));
              } catch {
                // Ignore
              }
              return next;
            });

            for (const incoming of payload.articles) {
              const matchedReason = matchArticleToPreferences(
                incoming,
                pushPrefsRef.current,
                uiLanguage
              );
              if (matchedReason) {
                void triggerAlertForArticle(incoming, matchedReason);
              }
            }
          } catch {
            // Ignore malformed chunk
          }
        });

        eventSource.onerror = () => {
          setStreamStatus('reconnecting');
          eventSource?.close();
          if (reconnectTimer) clearTimeout(reconnectTimer);
          reconnectTimer = setTimeout(connect, 8000);
        };
      } catch {
        setStreamStatus('reconnecting');
      }
    };

    connect();

    const handleVisibilityOrOnline = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      if (!eventSource || eventSource.readyState === 2) {
        connect();
      }
      void fetchFeed(effectiveModality, debouncedSearch, videoOnly);
    };

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibilityOrOnline);
    }
    window.addEventListener('online', handleVisibilityOrOnline);

    const fallbackPollTimer = setInterval(() => {
      void fetchFeed(effectiveModality, debouncedSearch, videoOnly);
    }, 3 * 60 * 1000);

    return () => {
      if (reconnectTimer) clearTimeout(reconnectTimer);
      clearInterval(fallbackPollTimer);
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityOrOnline);
      }
      window.removeEventListener('online', handleVisibilityOrOnline);
      eventSource?.close();
    };
  }, [triggerAlertForArticle, fetchFeed, effectiveModality, debouncedSearch, videoOnly, uiLanguage]);

  const handleManualRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    setErrorMsg(null);
    try {
      const res = await fetchWithTimeout(
        apiUrl('/api/news/refresh'),
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ modality: effectiveModality }),
        },
        20_000
      );
      if (!res.ok) throw new Error(t.refreshError);
      const data = (await res.json()) as NewsFeedResponse & {
        addedArticles?: NewsArticle[];
      };

      setArticles((prev) => {
        const map = new Map(prev.map((a) => [a.id, a]));
        for (const item of data.articles) {
          map.set(item.id, item);
        }
        return Array.from(map.values()).sort(
          (a, b) => (safeDateParse(b.pubDate) || 0) - (safeDateParse(a.pubDate) || 0)
        );
      });
      setLastUpdatedAt(data.lastUpdatedAt);
      setRateLimited(Boolean(data.rateLimited));

      if (Array.isArray(data.addedArticles)) {
        for (const incoming of data.addedArticles) {
          const matchedReason = matchArticleToPreferences(
            incoming,
            pushPrefsRef.current,
            uiLanguage
          );
          if (matchedReason) {
            void triggerAlertForArticle(incoming, matchedReason);
          }
        }
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.refreshError);
    } finally {
      setRefreshing(false);
    }
  };

  const handleOpenArticle = (article: NewsArticle) => {
    setActiveArticle(article);
    setReadHistory((prev) => {
      const withoutDup = prev.filter((item) => item.article.id !== article.id);
      return [{ article, readAt: new Date().toISOString() }, ...withoutDup].slice(0, 60);
    });
  };

  const handleToggleSave = (article: NewsArticle) => {
    setSavedArticles((prev) => {
      if (prev.some((a) => a.id === article.id)) {
        return prev.filter((a) => a.id !== article.id);
      }
      return [article, ...prev];
    });
  };

  const savedIdSet = useMemo(() => new Set(savedArticles.map((a) => a.id)), [savedArticles]);

  // Client-side filter + sort aligned with server filters, with automatic older-archive fallback
  const { filteredArticles, clientArchiveFallback } = useMemo(() => {
    const filterList = (ignoreDateWindow: boolean) =>
      articles.filter((article) => {
        if (effectiveModality !== 'all' && article.modality !== effectiveModality) {
          return false;
        }
        if (videoOnly && !article.videoUrl) {
          return false;
        }
        if (feedLanguageFilter !== 'all' && article.language !== feedLanguageFilter) {
          return false;
        }
        if (!ignoreDateWindow) {
          const pubTs = safeDateParse(article.pubDate);
          if (dateWindow === '24h') {
            if (!Number.isNaN(pubTs) && pubTs < Date.now() - 24 * 60 * 60 * 1000) return false;
          } else if (dateWindow === '7d') {
            if (!Number.isNaN(pubTs) && pubTs < Date.now() - 7 * 24 * 60 * 60 * 1000) return false;
          }
        }

        // Priority sub-competition filter
        if (
          (activeTab === 'futebol' ||
            activeTab === 'basquetebol' ||
            activeTab === 'tenis' ||
            activeTab === 'andebol') &&
          subCompetition !== 'all'
        ) {
          const compOption = PRIORITY_COMPETITIONS[activeTab].find((c) => c.id === subCompetition);
          if (compOption && compOption.queryTerms.length > 0) {
            const hay =
              `${article.title} ${article.description} ${article.competitionTag} ${article.keywords.join(' ')} ${article.country.join(' ')}`.toLowerCase();
            const matched = compOption.queryTerms.some((term) => hay.includes(term));
            if (!matched) return false;
          }
        }

        if (searchQuery.trim().length > 0) {
          const q = searchQuery.trim().toLowerCase();
          const match =
            article.title.toLowerCase().includes(q) ||
            article.description.toLowerCase().includes(q) ||
            article.competitionTag.toLowerCase().includes(q) ||
            article.sourceName.toLowerCase().includes(q) ||
            article.country.some((c) => c.toLowerCase().includes(q)) ||
            article.keywords.some((k) => k.toLowerCase().includes(q));
          if (!match) return false;
        }

        return true;
      });

    let usedFallback = false;
    let list = filterList(false);

    if (list.length === 0 && (dateWindow === '24h' || dateWindow === '7d')) {
      const archived = filterList(true);
      if (archived.length > 0) {
        list = archived;
        usedFallback = true;
      }
    }

    list = [...list];
    if (sortMode === 'relevance') {
      list.sort((a, b) => {
        if (b.relevanceScore !== a.relevanceScore) return b.relevanceScore - a.relevanceScore;
        return (safeDateParse(b.pubDate) || 0) - (safeDateParse(a.pubDate) || 0);
      });
    } else {
      list.sort((a, b) => (safeDateParse(b.pubDate) || 0) - (safeDateParse(a.pubDate) || 0));
    }

    return { filteredArticles: list, clientArchiveFallback: usedFallback };
  }, [
    articles,
    effectiveModality,
    videoOnly,
    feedLanguageFilter,
    dateWindow,
    activeTab,
    subCompetition,
    searchQuery,
    sortMode,
  ]);

  const modalityCounts = useMemo(() => {
    const counts: Record<ModalityId, number> = {
      futebol: 0,
      basquetebol: 0,
      tenis: 0,
      andebol: 0,
      voleibol: 0,
      atletismo: 0,
      formula1: 0,
      boxe: 0,
      mma: 0,
      rugby: 0,
      basebol: 0,
      outros: 0,
    };
    for (const a of articles) {
      counts[a.modality] += 1;
    }
    return counts;
  }, [articles]);

  const videoHighlights = useMemo(
    () => articles.filter((a) => Boolean(a.videoUrl)).slice(0, 3),
    [articles]
  );

  const handleUpdatePushPrefs = (next: PushPreferences) => {
    setPushPrefs(next);
    savePushPreferences(next);
  };

  const handleToggleModalityPush = (id: ModalityId) => {
    const exists = pushPrefs.modalities.includes(id);
    handleUpdatePushPrefs({
      ...pushPrefs,
      modalities: exists
        ? pushPrefs.modalities.filter((m) => m !== id)
        : [...pushPrefs.modalities, id],
    });
  };

  const handleAddKeywordAlert = (kw: string) => {
    const cleaned = kw.trim();
    if (!cleaned) return;
    if (pushPrefs.customKeywords.some((k) => k.toLowerCase() === cleaned.toLowerCase())) return;
    handleUpdatePushPrefs({
      ...pushPrefs,
      enabled: true,
      customKeywords: [...pushPrefs.customKeywords, cleaned],
    });
  };

  const handleRequestBrowserPermission = async () => {
    const result = await requestBrowserPushPermission();
    setPermissionStatus(result);
    if (result === 'granted') {
      handleUpdatePushPrefs({ ...pushPrefs, browserPushGranted: true, enabled: true });
    }
  };

  const handleTestPush = () => {
    const pool = articles.length > 0 ? articles : savedArticles;
    if (pool.length === 0) return;

    let candidate = pool.find((a) =>
      Boolean(matchArticleToPreferences(a, pushPrefs, uiLanguage))
    );
    let reason = candidate
      ? matchArticleToPreferences(candidate, pushPrefs, uiLanguage) || ''
      : '';

    if (!candidate) {
      candidate = pool[0];
      reason = `${MODALITY_MAP[candidate.modality].label[uiLanguage]}`;
    }
    void triggerAlertForArticle(candidate, reason, true);
  };

  const handleSelectTab = (tab: AppTab) => {
    setActiveTab(tab);
    setSubCompetition('all');
    if (tab !== 'home') {
      setVideoOnly(false);
    }
  };

  const unreadAlertsCount = useMemo(
    () => alertLogs.filter((l) => !l.read).length,
    [alertLogs]
  );

  const leadArticle = filteredArticles[0] || null;
  const secondaryArticles = filteredArticles.slice(1, 4);
  const wireArticles = filteredArticles.slice(4);

  // Automatic non-blocking batch translation for visible cards + open modal when article.language !== uiLanguage
  useEffect(() => {
    if (activeTab === 'perfil') return;

    const visibleCandidates: NewsArticle[] = [];
    const seenIds = new Set<string>();
    const addCandidate = (art: NewsArticle | null | undefined) => {
      if (!art || seenIds.has(art.id)) return;
      seenIds.add(art.id);
      if (art.language !== uiLanguage) {
        visibleCandidates.push(art);
      }
    };

    if (activeArticle) addCandidate(activeArticle);
    for (const art of filteredArticles.slice(0, 16)) addCandidate(art);
    for (const vid of videoHighlights) addCandidate(vid);

    const toTranslate = visibleCandidates.filter((art) => {
      const key = getTranslationCacheKey(art.id, uiLanguage);
      return !translations[key] && !attemptedTranslationKeysRef.current.has(key);
    });

    if (toTranslate.length === 0) return;

    let cancelled = false;
    const batches: NewsArticle[][] = [];
    for (let i = 0; i < Math.min(toTranslate.length, 16); i += 8) {
      batches.push(toTranslate.slice(i, i + 8));
    }

    const keysBeingFetched: string[] = [];
    for (const batch of batches) {
      for (const art of batch) {
        const k = getTranslationCacheKey(art.id, uiLanguage);
        attemptedTranslationKeysRef.current.add(k);
        keysBeingFetched.push(k);
      }
    }

    setTranslatingKeys((prev) => {
      const next = new Set(prev);
      for (const k of keysBeingFetched) next.add(k);
      return next;
    });

    void (async () => {
      try {
        for (const batch of batches) {
          if (cancelled) break;
          const mapResult = await requestBatchTranslation(
            uiLanguage,
            batch.map((b) => ({
              id: b.id,
              title: b.title,
              description: b.description,
            }))
          );

          if (cancelled) break;
          const entries = Object.entries(mapResult);
          if (entries.length > 0) {
            setTranslations((prev) => {
              const updated = { ...prev };
              for (const [id, text] of entries) {
                updated[getTranslationCacheKey(id, uiLanguage)] = text;
              }
              saveCachedTranslations(updated);
              return updated;
            });
          }
        }
      } finally {
        if (!cancelled) {
          setTranslatingKeys((prev) => {
            const next = new Set(prev);
            for (const k of keysBeingFetched) next.delete(k);
            return next;
          });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [filteredArticles, videoHighlights, activeArticle, uiLanguage, activeTab, translations]);

  const getDisplayContent = useCallback(
    (article: NewsArticle) => {
      const key = getTranslationCacheKey(article.id, uiLanguage);
      const translated = article.language !== uiLanguage ? translations[key] : undefined;
      const isTranslated = Boolean(translated);
      const showingOriginal = showOriginalIds.has(article.id);
      const isTranslating =
        article.language !== uiLanguage && !translated && translatingKeys.has(key);

      return {
        title: isTranslated && !showingOriginal ? translated!.title : article.title,
        description:
          isTranslated && !showingOriginal && translated!.summary
            ? translated!.summary
            : article.description,
        isTranslated,
        showingOriginal,
        isTranslating,
      };
    },
    [uiLanguage, translations, showOriginalIds, translatingKeys]
  );

  const isPrioritySportTab =
    activeTab === 'futebol' ||
    activeTab === 'basquetebol' ||
    activeTab === 'tenis' ||
    activeTab === 'andebol';

  return (
    <div
      id="top"
      className="min-h-screen min-h-dvh flex flex-col bg-[#F7F8F6] dark:bg-[#0B0F14] text-[#111827] dark:text-[#F3F4F6] transition-colors pb-16 md:pb-0"
    >
      <Header
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        unreadAlertsCount={unreadAlertsCount}
        onOpenNotifications={() => handleSelectTab('perfil')}
        language={uiLanguage}
      />

      {/* Utility Toolbar (Live status, Search, Filters, Languages, Refresh, Theme, Install) */}
      {activeTab !== 'perfil' && (
        <section
          aria-label={t.searchPlaceholder}
          className="border-b border-neutral-200 dark:border-neutral-800 bg-white/80 dark:bg-[#11161E]/85"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs text-neutral-600 dark:text-neutral-400">
                <span className="inline-flex items-center gap-1.5 font-semibold text-neutral-900 dark:text-neutral-100">
                  <Radio
                    className={`w-3.5 h-3.5 ${
                      streamStatus === 'connected'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-amber-600'
                    }`}
                  />
                  {streamStatus === 'connected' ? t.liveConnected : t.reconnecting}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">
                  {t.updatedAt} {formatClockTime(lastUpdatedAt, uiLanguage)}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <PWAInstallButton language={uiLanguage} compact />

                <button
                  type="button"
                  onClick={() => void handleManualRefresh()}
                  disabled={refreshing}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                  <span>{refreshing ? t.refreshing : t.refreshNow}</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleTheme}
                  aria-pressed={isDark}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0"
                >
                  {isDark ? (
                    <Sun className="w-3.5 h-3.5 text-amber-400" />
                  ) : (
                    <Moon className="w-3.5 h-3.5" />
                  )}
                  <span className="hidden sm:inline">{isDark ? t.lightMode : t.darkMode}</span>
                </button>
              </div>
            </div>

            {/* Search, Sort, Date & Feed Source Language Row */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  aria-label={t.searchPlaceholder}
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-neutral-400 hidden sm:block" />
                <select
                  aria-label={t.filterDateAria}
                  value={dateWindow}
                  onChange={(e) => setDateWindow(e.target.value as 'all' | '24h' | '7d')}
                  className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200"
                >
                  <option value="all">{t.dateAll}</option>
                  <option value="24h">{t.date24h}</option>
                  <option value="7d">{t.date7d}</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <ArrowUpDown className="w-3.5 h-3.5 text-neutral-400 hidden sm:block" />
                <select
                  aria-label={t.sortNewsAria}
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value as SortMode)}
                  className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200"
                >
                  <option value="recent">{t.sortRecent}</option>
                  <option value="relevance">{t.sortRelevance}</option>
                </select>
              </div>

              {/* Feed Origin Language Filter (does not alter active UI language) */}
              <div
                role="group"
                aria-label={t.feedLanguageAria}
                className="flex items-center p-0.5 bg-neutral-100 dark:bg-neutral-900 rounded-lg border border-neutral-200 dark:border-neutral-800"
              >
                <button
                  type="button"
                  onClick={() => setFeedLanguageFilter('all')}
                  className={`px-2 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    feedLanguageFilter === 'all'
                      ? 'bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs'
                      : 'text-neutral-600 dark:text-neutral-400'
                  }`}
                >
                  {t.allSources}
                </button>
                {(['pt', 'en', 'fr', 'es'] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setFeedLanguageFilter(lang)}
                    className={`px-2 py-1 text-xs font-medium uppercase rounded-md transition-colors whitespace-nowrap ${
                      feedLanguageFilter === lang
                        ? 'bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs'
                        : 'text-neutral-600 dark:text-neutral-400'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Home 12-Modalities Filter Bar */}
      {activeTab === 'home' && (
        <section
          aria-label={t.allModalities}
          className="border-b border-neutral-200 dark:border-neutral-800 bg-[#F7F8F6] dark:bg-[#0B0F14]"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center gap-1.5 overflow-x-auto scroll-touch">
            <button
              type="button"
              onClick={() => {
                setHomeModality('all');
                setVideoOnly(false);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                homeModality === 'all' && !videoOnly
                  ? 'bg-emerald-700 text-white'
                  : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/70 dark:hover:bg-neutral-800/70'
              }`}
            >
              {t.allModalities}
            </button>
            <button
              type="button"
              onClick={() => setVideoOnly((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                videoOnly
                  ? 'bg-blue-700 text-white'
                  : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200/70 dark:hover:bg-neutral-800/70'
              }`}
            >
              <Play className="w-3 h-3 fill-current" />
              {t.videoOnly}
            </button>
            {MODALITIES.map((mod) => {
              const active = homeModality === mod.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => {
                    setHomeModality(mod.id);
                    setVideoOnly(false);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 font-semibold'
                      : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/70 dark:hover:bg-neutral-800/70'
                  }`}
                >
                  {mod.label[uiLanguage]}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Priority Sport Sub-Competitions Strip */}
      {isPrioritySportTab && (
        <section
          aria-label={t.modalitiesDirectory}
          className="border-b border-neutral-200 dark:border-neutral-800 bg-[#F7F8F6] dark:bg-[#0B0F14]"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center gap-1.5 overflow-x-auto scroll-touch">
            {PRIORITY_COMPETITIONS[activeTab].map((comp) => {
              const active = subCompetition === comp.id;
              return (
                <button
                  key={comp.id}
                  type="button"
                  onClick={() => setSubCompetition(comp.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-emerald-700 text-white font-semibold'
                      : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/70 dark:hover:bg-neutral-800/70'
                  }`}
                >
                  {t.subCompetitions[comp.id] || comp.label}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
        {activeTab === 'perfil' ? (
          <ProfileView
            language={uiLanguage}
            languagePref={langPref}
            detectionSource={detectionSource}
            onChangeLanguagePref={handleChangeLanguagePref}
            isDark={isDark}
            onToggleDark={handleToggleTheme}
            savedArticles={savedArticles}
            onRemoveSaved={handleToggleSave}
            readHistory={readHistory}
            onClearHistory={() => setReadHistory([])}
            onOpenArticle={handleOpenArticle}
            pushPrefs={pushPrefs}
            onUpdatePushPrefs={handleUpdatePushPrefs}
            permissionStatus={permissionStatus}
            onRequestBrowserPermission={handleRequestBrowserPermission}
            alertLogs={alertLogs}
            onMarkAllAlertsRead={() => {
              const updated = alertLogs.map((l) => ({ ...l, read: true }));
              setAlertLogs(updated);
              saveAlertLogs(updated);
            }}
            onClearAlertLogs={() => {
              setAlertLogs([]);
              saveAlertLogs([]);
            }}
            onTestPush={handleTestPush}
            adMobStatus={adMobStatus}
          />
        ) : (
          <>
            {/* Priority Sport Hub Header + Honest Live Telemetry Notice */}
            {isPrioritySportTab && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h1 className="font-display text-2xl sm:text-3xl font-bold text-neutral-950 dark:text-white">
                      {MODALITY_MAP[activeTab].label[uiLanguage]}
                    </h1>
                    <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                      {MODALITY_MAP[activeTab].description[uiLanguage]}
                    </p>
                  </div>
                  <span className="text-xs font-mono-tabular text-neutral-500 dark:text-neutral-400">
                    {filteredArticles.length} {t.availableNewsCount}
                  </span>
                </div>

                <div className="p-3.5 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/25 text-blue-950 dark:text-blue-200 text-xs flex items-start gap-2.5">
                  <Info className="w-4 h-4 shrink-0 mt-0.5 text-blue-700 dark:text-blue-400" />
                  <span>{t.noLiveTelemetryNotice}</span>
                </div>
              </div>
            )}

            {/* Archive Fallback Notice when showing older archived news */}
            {(serverArchiveFallback || clientArchiveFallback) && !loading && (
              <div className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/80 dark:bg-neutral-900/60 text-neutral-700 dark:text-neutral-300 text-xs flex items-center justify-between gap-4">
                <span>{t.archiveFallbackNotice}</span>
                {dateWindow !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setDateWindow('all')}
                    className="font-semibold text-emerald-700 dark:text-emerald-400 underline whitespace-nowrap shrink-0"
                  >
                    {t.viewFullArchive}
                  </button>
                )}
              </div>
            )}

            {/* API Error / Rate Limit Notice */}
            {(errorMsg || rateLimited) && (
              <div className="p-4 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200 text-xs flex items-center justify-between gap-4">
                <span>{errorMsg || t.rateLimitErrorNotice}</span>
                <button
                  type="button"
                  onClick={() => void fetchFeed(effectiveModality, debouncedSearch, videoOnly)}
                  className="font-semibold underline whitespace-nowrap shrink-0"
                >
                  {t.retryBtn}
                </button>
              </div>
            )}

            {loading ? (
              <div className="space-y-8" aria-busy="true" aria-label={t.loadingAria}>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                  <div className="lg:col-span-7 aspect-video bg-neutral-200 dark:bg-neutral-800 rounded-xl" />
                  <div className="lg:col-span-5 flex flex-col justify-center space-y-4 py-4">
                    <div className="h-3 w-40 bg-neutral-200 dark:bg-neutral-800 rounded" />
                    <div className="h-8 w-full bg-neutral-200 dark:bg-neutral-800 rounded" />
                    <div className="h-8 w-4/5 bg-neutral-200 dark:bg-neutral-800 rounded" />
                    <div className="h-20 w-full bg-neutral-200 dark:bg-neutral-800 rounded" />
                  </div>
                </div>
              </div>
            ) : filteredArticles.length === 0 ? (
              <div className="py-16 px-6 text-center rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131922] space-y-4">
                <h2 className="font-display text-2xl font-bold text-neutral-900 dark:text-neutral-100">
                  {t.emptyTitle}
                </h2>
                <p className="text-sm text-neutral-600 dark:text-neutral-400 max-w-md mx-auto">
                  {t.emptySubtitle}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setHomeModality('all');
                    setSubCompetition('all');
                    setVideoOnly(false);
                    setFeedLanguageFilter('all');
                    setDateWindow('all');
                    setSearchQuery('');
                  }}
                  className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors"
                >
                  {t.clearFilters}
                </button>
              </div>
            ) : (
              <>
                {/* Tier 1: Lead Headline */}
                {leadArticle &&
                  (() => {
                    const leadView = getDisplayContent(leadArticle);
                    return (
                      <article className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch pb-8 border-b border-neutral-200 dark:border-neutral-800">
                        <div className="lg:col-span-7">
                          <button
                            type="button"
                            onClick={() => handleOpenArticle(leadArticle)}
                            className="relative block w-full h-full min-h-[250px] lg:min-h-[380px] rounded-xl overflow-hidden bg-neutral-200 dark:bg-neutral-900 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
                          >
                            <ArticleImage
                              src={
                                getEnhancedVideoPoster(
                                  leadArticle.videoUrl,
                                  leadArticle.imageUrl,
                                  leadArticle.fallbackImage,
                                  leadArticle.link
                                ).primary
                              }
                              fallbackSrc={
                                getEnhancedVideoPoster(
                                  leadArticle.videoUrl,
                                  leadArticle.imageUrl,
                                  leadArticle.fallbackImage,
                                  leadArticle.link
                                ).fallback
                              }
                              alt={leadView.title}
                              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                            />
                            {leadArticle.videoUrl && (
                              <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black/80 text-white text-xs font-semibold">
                                <Play className="w-3.5 h-3.5 fill-current" />
                                {t.watchVideo} · HD
                              </span>
                            )}
                          </button>
                        </div>

                        <div className="lg:col-span-5 flex flex-col justify-between py-1 space-y-5">
                          <div className="space-y-4">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-neutral-500 dark:text-neutral-400">
                              <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                                {MODALITY_MAP[leadArticle.modality].label[uiLanguage]}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-medium text-neutral-800 dark:text-neutral-200">
                                {leadArticle.competitionTag}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{leadArticle.sourceName}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono-tabular">
                                {formatRelativeTime(leadArticle.pubDate, uiLanguage)}
                              </span>
                              {(leadView.isTranslating || leadView.isTranslated) && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  {leadView.isTranslating ? (
                                    <span className="text-blue-700 dark:text-blue-400">
                                      {t.translatingLabel}
                                    </span>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => toggleShowOriginal(leadArticle.id)}
                                      className="text-blue-700 dark:text-blue-400 hover:underline font-medium"
                                    >
                                      {leadView.showingOriginal
                                        ? t.viewTranslated
                                        : `${t.translatedTag} · ${t.viewOriginal}`}
                                    </button>
                                  )}
                                </>
                              )}
                            </div>

                            <h1
                              onClick={() => handleOpenArticle(leadArticle)}
                              className="font-display text-2xl sm:text-3xl lg:text-[2.3rem] font-bold leading-[1.15] tracking-tight text-neutral-950 dark:text-neutral-50 cursor-pointer hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors text-balance"
                            >
                              {leadView.title}
                            </h1>

                            <p className="text-sm sm:text-base leading-relaxed text-neutral-600 dark:text-neutral-300 line-clamp-4">
                              {leadView.description}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5 pt-2">
                            <button
                              type="button"
                              onClick={() => handleOpenArticle(leadArticle)}
                              className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                            >
                              {t.readArticle}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleSave(leadArticle)}
                              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                                savedIdSet.has(leadArticle.id)
                                  ? 'border-emerald-700 bg-emerald-700/10 text-emerald-800 dark:text-emerald-300'
                                  : 'border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300'
                              }`}
                            >
                              <Bookmark className="w-3.5 h-3.5" />
                              {savedIdSet.has(leadArticle.id) ? t.savedFavorite : t.saveFavorite}
                            </button>
                            <a
                              href={`https://wa.me/?text=${encodeURIComponent(`${leadView.title}\n${leadArticle.link}`)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              {t.shareWhatsApp}
                            </a>
                          </div>
                        </div>
                      </article>
                    );
                  })()}

                {/* Tier 2: Secondary Highlights */}
                {secondaryArticles.length > 0 && (
                  <section aria-label={t.leadStories} className="space-y-4">
                    <div className="flex items-baseline justify-between gap-4">
                      <h2 className="font-display text-lg font-bold text-neutral-900 dark:text-neutral-100">
                        {t.leadStories}
                      </h2>
                      <span className="text-xs text-neutral-500 dark:text-neutral-400 font-mono-tabular">
                        {filteredArticles.length} {t.articlesCountLabel}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {secondaryArticles.map((article) => {
                        const isSaved = savedIdSet.has(article.id);
                        const view = getDisplayContent(article);
                        return (
                          <article
                            key={article.id}
                            className="flex flex-col rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131922] overflow-hidden hover:border-neutral-300 dark:hover:border-neutral-700 transition-colors"
                          >
                            <button
                              type="button"
                              onClick={() => handleOpenArticle(article)}
                              className="relative aspect-4/3 w-full overflow-hidden bg-neutral-100 dark:bg-neutral-900 group focus-visible:outline-none"
                            >
                              <ArticleImage
                                src={
                                  getEnhancedVideoPoster(
                                    article.videoUrl,
                                    article.imageUrl,
                                    article.fallbackImage,
                                    article.link
                                  ).primary
                                }
                                fallbackSrc={
                                  getEnhancedVideoPoster(
                                    article.videoUrl,
                                    article.imageUrl,
                                    article.fallbackImage,
                                    article.link
                                  ).fallback
                                }
                                alt={view.title}
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                              />
                              {article.videoUrl && (
                                <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/80 text-white text-[11px] font-semibold">
                                  <Play className="w-3 h-3 fill-current" />
                                  {t.videoBadge} · HD
                                </span>
                              )}
                            </button>

                            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                              <div className="space-y-2.5">
                                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                                    {MODALITY_MAP[article.modality].label[uiLanguage]}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span>{article.competitionTag}</span>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-mono-tabular">
                                    {formatRelativeTime(article.pubDate, uiLanguage)}
                                  </span>
                                </div>

                                <h3
                                  onClick={() => handleOpenArticle(article)}
                                  className="font-display text-lg font-bold leading-snug text-neutral-950 dark:text-neutral-50 cursor-pointer hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors line-clamp-2 text-balance"
                                >
                                  {view.title}
                                </h3>

                                <p className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400 line-clamp-2">
                                  {view.description}
                                </p>
                              </div>

                              <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800/80 flex items-center justify-between gap-2 text-xs">
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className="text-neutral-500 dark:text-neutral-400 truncate">
                                    {article.sourceName}
                                  </span>
                                  {view.isTranslating ? (
                                    <span className="text-[11px] text-blue-700 dark:text-blue-400 shrink-0">
                                      {t.translatingLabel}
                                    </span>
                                  ) : view.isTranslated ? (
                                    <button
                                      type="button"
                                      onClick={() => toggleShowOriginal(article.id)}
                                      className="text-[11px] font-medium text-blue-700 dark:text-blue-400 hover:underline shrink-0"
                                    >
                                      {view.showingOriginal ? t.viewTranslated : t.viewOriginal}
                                    </button>
                                  ) : null}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleToggleSave(article)}
                                  aria-label={isSaved ? t.removeFavoriteAria : t.saveFavorite}
                                  className={`p-1.5 rounded-md transition-colors shrink-0 ${
                                    isSaved
                                      ? 'text-emerald-700 bg-emerald-700/10'
                                      : 'text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
                                  }`}
                                >
                                  <Bookmark className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </section>
                )}

                {/* Home Video Highlights Strip */}
                {activeTab === 'home' && homeModality === 'all' && !videoOnly && videoHighlights.length > 0 && (
                  <section
                    aria-label={t.videoSectionTitle}
                    className="p-6 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131922] space-y-4"
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <div className="flex items-center gap-2">
                        <Play className="w-4 h-4 text-blue-700 dark:text-blue-400 fill-current" />
                        <h2 className="font-display text-lg font-bold text-neutral-950 dark:text-white">
                          {t.videoSectionTitle}
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => setVideoOnly(true)}
                        className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline"
                      >
                        {t.seeAllVideos}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                      {videoHighlights.map((vid) => {
                        const vidView = getDisplayContent(vid);
                        return (
                          <button
                            key={`vid-${vid.id}`}
                            type="button"
                            onClick={() => handleOpenArticle(vid)}
                            className="text-left group space-y-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 rounded-lg"
                          >
                            <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-neutral-900">
                              <ArticleImage
                                src={
                                  getEnhancedVideoPoster(
                                    vid.videoUrl,
                                    vid.imageUrl,
                                    vid.fallbackImage,
                                    vid.link
                                  ).primary
                                }
                                fallbackSrc={
                                  getEnhancedVideoPoster(
                                    vid.videoUrl,
                                    vid.imageUrl,
                                    vid.fallbackImage,
                                    vid.link
                                  ).fallback
                                }
                                alt={vidView.title}
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                              />
                              <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                              <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-700 text-white text-[11px] font-semibold">
                                <Play className="w-3 h-3 fill-current" />
                                {t.playVideo} · HD
                              </span>
                            </div>
                            <div className="space-y-1">
                              <div className="text-xs text-neutral-500 dark:text-neutral-400">
                                <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                                  {MODALITY_MAP[vid.modality].label[uiLanguage]}
                                </span>
                                {' · '}
                                <span>{vid.sourceName}</span>
                                {' · '}
                                <span className="font-mono-tabular">
                                  {formatRelativeTime(vid.pubDate, uiLanguage)}
                                </span>
                              </div>
                              <h3 className="font-display text-sm font-bold leading-snug text-neutral-950 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 line-clamp-2">
                                {vidView.title}
                              </h3>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                )}

                {/* Policy-Compliant AdMob Banner Slot (Only renders when valid AdMob IDs exist) */}
                <AdMobBannerSlot status={adMobStatus} placement="feed-mid" language={uiLanguage} />

                {/* Tier 3: Chronological Wire + 12 Modalities Sidebar */}
                <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-2">
                  <div className="lg:col-span-8 space-y-4">
                    <div className="flex items-baseline justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
                      <h2 className="font-display text-lg font-bold text-neutral-900 dark:text-neutral-100">
                        {t.moreNews}
                      </h2>
                      <span className="text-xs text-neutral-500 dark:text-neutral-400">
                        {sortMode === 'recent' ? t.sortRecent : t.sortRelevance}
                      </span>
                    </div>

                    {wireArticles.length === 0 ? (
                      <p className="py-6 text-sm text-neutral-500 dark:text-neutral-400">
                        {t.allShownAbove}
                      </p>
                    ) : (
                      <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
                        {wireArticles.map((article) => {
                          const isSaved = savedIdSet.has(article.id);
                          const view = getDisplayContent(article);
                          return (
                            <article
                              key={article.id}
                              className="py-5 flex flex-col sm:flex-row gap-4 sm:gap-5 items-start group"
                            >
                              <button
                                type="button"
                                onClick={() => handleOpenArticle(article)}
                                className="relative w-full sm:w-44 aspect-4/3 rounded-lg overflow-hidden bg-neutral-100 dark:bg-neutral-900 shrink-0 focus-visible:outline-none"
                              >
                                <ArticleImage
                                  src={
                                    getEnhancedVideoPoster(
                                      article.videoUrl,
                                      article.imageUrl,
                                      article.fallbackImage,
                                      article.link
                                    ).primary
                                  }
                                  fallbackSrc={
                                    getEnhancedVideoPoster(
                                      article.videoUrl,
                                      article.imageUrl,
                                      article.fallbackImage,
                                      article.link
                                    ).fallback
                                  }
                                  alt={view.title}
                                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                                />
                                {article.videoUrl && (
                                  <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-black/80 text-white text-[10px] font-semibold">
                                    <Play className="w-2.5 h-2.5 fill-current" />
                                    {t.videoBadge} · HD
                                  </span>
                                )}
                              </button>

                              <div className="flex-1 min-w-0 space-y-2">
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                                    {MODALITY_MAP[article.modality].label[uiLanguage]}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span>{article.competitionTag}</span>
                                  <span aria-hidden="true">·</span>
                                  <span>{article.sourceName}</span>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-mono-tabular">
                                    {formatClockTime(article.pubDate, uiLanguage)} (
                                    {formatRelativeTime(article.pubDate, uiLanguage)})
                                  </span>
                                </div>

                                <h3
                                  onClick={() => handleOpenArticle(article)}
                                  className="font-display text-lg font-bold leading-snug text-neutral-950 dark:text-neutral-50 cursor-pointer hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors text-balance"
                                >
                                  {view.title}
                                </h3>

                                <p className="text-xs sm:text-sm leading-relaxed text-neutral-600 dark:text-neutral-400 line-clamp-2">
                                  {view.description}
                                </p>

                                <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
                                  <button
                                    type="button"
                                    onClick={() => handleOpenArticle(article)}
                                    className="font-semibold text-neutral-900 dark:text-neutral-100 hover:text-emerald-700 dark:hover:text-emerald-400"
                                  >
                                    {t.readArticle}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleToggleSave(article)}
                                    className={`font-medium ${
                                      isSaved
                                        ? 'text-emerald-700 dark:text-emerald-400'
                                        : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-200'
                                    }`}
                                  >
                                    {isSaved ? t.savedFavorite : t.saveFavorite}
                                  </button>
                                  <a
                                    href={article.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-neutral-500 hover:text-blue-700 dark:hover:text-blue-400"
                                  >
                                    {article.sourceName}
                                  </a>
                                  {view.isTranslating ? (
                                    <span className="text-[11px] text-blue-700 dark:text-blue-400">
                                      {t.translatingLabel}
                                    </span>
                                  ) : view.isTranslated ? (
                                    <button
                                      type="button"
                                      onClick={() => toggleShowOriginal(article.id)}
                                      className="text-[11px] font-medium text-blue-700 dark:text-blue-400 hover:underline"
                                    >
                                      {view.showingOriginal
                                        ? t.viewTranslated
                                        : `${t.translatedTag} · ${t.viewOriginal}`}
                                    </button>
                                  ) : null}
                                </div>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Right 4 cols: 12 Modalities Coverage & Quick Push Toggle */}
                  <aside className="lg:col-span-4 space-y-5">
                    <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131922] p-5 space-y-4">
                      <div className="pb-3 border-b border-neutral-200 dark:border-neutral-800">
                        <h2 className="font-display text-base font-bold text-neutral-950 dark:text-white">
                          {t.modalitiesDirectory}
                        </h2>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                          {t.modalitiesDirectorySub}
                        </p>
                      </div>

                      <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
                        {MODALITIES.map((mod) => {
                          const pushActive =
                            pushPrefs.enabled && pushPrefs.modalities.includes(mod.id);
                          const isSelected = effectiveModality === mod.id;

                          return (
                            <div
                              key={mod.id}
                              className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  if (
                                    mod.id === 'futebol' ||
                                    mod.id === 'basquetebol' ||
                                    mod.id === 'tenis' ||
                                    mod.id === 'andebol'
                                  ) {
                                    handleSelectTab(mod.id);
                                  } else {
                                    setActiveTab('home');
                                    setHomeModality(isSelected ? 'all' : mod.id);
                                  }
                                }}
                                className="flex-1 min-w-0 text-left group"
                              >
                                <div className="flex items-center gap-2">
                                  <span
                                    className={`text-sm font-semibold transition-colors ${
                                      isSelected
                                        ? 'text-emerald-700 dark:text-emerald-400'
                                        : 'text-neutral-900 dark:text-neutral-100 group-hover:text-emerald-700'
                                    }`}
                                  >
                                    {mod.label[uiLanguage]}
                                  </span>
                                  <span className="text-xs font-mono-tabular text-neutral-400">
                                    {modalityCounts[mod.id]}
                                  </span>
                                </div>
                                <span className="block text-xs text-neutral-500 dark:text-neutral-400 truncate">
                                  {mod.examples.join(' · ')}
                                </span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleToggleModalityPush(mod.id)}
                                aria-label={`${t.toggleAlertsFor} ${mod.label[uiLanguage]}`}
                                className={`p-2 rounded-lg border transition-colors shrink-0 ${
                                  pushActive
                                    ? 'border-emerald-700/30 bg-emerald-700/10 text-emerald-700 dark:text-emerald-400'
                                    : 'border-neutral-200 dark:border-neutral-700 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200'
                                }`}
                              >
                                {pushActive ? (
                                  <Bell className="w-3.5 h-3.5" />
                                ) : (
                                  <BellOff className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          );
                        })}
                      </div>

                      <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800">
                        <button
                          type="button"
                          onClick={() => handleSelectTab('perfil')}
                          className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-700 rounded-lg transition-colors"
                        >
                          {t.manageNotificationsBtn}
                        </button>
                      </div>
                    </div>
                  </aside>
                </section>
              </>
            )}
          </>
        )}
      </main>

      {/* Clean Editorial Footer */}
      <footer className="border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#11161E]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500 dark:text-neutral-400">
          <div className="flex items-center gap-3">
            <img
              src="/assets/aistudio/image_251fe1e5__1__a87ad51c.jpg"
              alt="ArenaPress"
              className="w-7 h-7 rounded-md object-cover bg-white border border-neutral-200 dark:border-neutral-700 shrink-0"
            />
            <span className="font-display font-bold text-neutral-900 dark:text-neutral-100">
              ArenaPress
            </span>
            <span aria-hidden="true">·</span>
            <span>{t.footerTagline}</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => handleSelectTab('perfil')}
              className="hover:text-neutral-900 dark:hover:text-neutral-200 transition-colors"
            >
              {t.navProfile}
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('futebol')}
              className="hover:text-neutral-900 dark:hover:text-neutral-200 transition-colors"
            >
              {t.navFootball}
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('basquetebol')}
              className="hover:text-neutral-900 dark:hover:text-neutral-200 transition-colors"
            >
              {t.navBasketball}
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile & Tablet Fixed Bottom Navigation */}
      <BottomNav activeTab={activeTab} onSelectTab={handleSelectTab} language={uiLanguage} />

      {/* Offline Status Banner */}
      <OfflineIndicator language={uiLanguage} />

      {/* Article Reader Modal */}
      {(() => {
        const modalView = activeArticle ? getDisplayContent(activeArticle) : null;
        return (
          <ArticleModal
            article={activeArticle}
            language={uiLanguage}
            isSaved={activeArticle ? savedIdSet.has(activeArticle.id) : false}
            hasKeywordAlert={
              activeArticle
                ? pushPrefs.customKeywords.some(
                    (k) => k.toLowerCase() === activeArticle.competitionTag.toLowerCase()
                  )
                : false
            }
            translatedTitle={
              modalView && modalView.isTranslated ? modalView.title : undefined
            }
            translatedDescription={
              modalView && modalView.isTranslated ? modalView.description : undefined
            }
            isTranslating={modalView ? modalView.isTranslating : false}
            showingOriginal={modalView ? modalView.showingOriginal : false}
            onToggleOriginal={
              activeArticle ? () => toggleShowOriginal(activeArticle.id) : undefined
            }
            onClose={() => setActiveArticle(null)}
            onToggleSave={handleToggleSave}
            onAddKeywordAlert={handleAddKeywordAlert}
          />
        );
      })()}

      {/* Non-blocking Real-Time Push Toast */}
      {toast &&
        (() => {
          const toastView = getDisplayContent(toast.article);
          return (
            <div
              role="status"
              aria-live="polite"
              className="fixed bottom-16 md:bottom-4 right-4 z-50 w-[calc(100%-2rem)] max-w-sm rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#131922] shadow-xl p-4 flex items-start gap-3"
            >
              <Bell className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400 truncate">
                    {toast.reason}
                  </span>
                  <button
                    type="button"
                    onClick={() => setToast(null)}
                    aria-label={t.closeToastAria}
                    className="text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    handleOpenArticle(toast.article);
                    setToast(null);
                  }}
                  className="text-left text-xs font-semibold text-neutral-900 dark:text-neutral-100 hover:text-emerald-700 line-clamp-2"
                >
                  {toastView.title}
                </button>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  {MODALITY_MAP[toast.article.modality].label[uiLanguage]} · {toast.article.sourceName}
                </p>
              </div>
            </div>
          );
        })()}
    </div>
  );
}
