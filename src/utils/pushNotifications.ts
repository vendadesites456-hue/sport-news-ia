import {
  DEFAULT_PUSH_PREFERENCES,
  MODALITY_MAP,
  type NewsArticle,
  type NotificationTriggerKind,
  type PushAlertLog,
  type PushPreferences,
  type SupportedLanguage,
} from '../shared/types.ts';
import { browserFeatures, safeStorage } from './browserCompat.ts';

const PREFS_STORAGE_KEY = 'sportsnewsia_push_prefs_v2';
const ALERTS_STORAGE_KEY = 'sportsnewsia_push_logs_v2';
const SEEN_ALERT_IDS_KEY = 'sportsnewsia_seen_alert_ids_v2';

export function loadPushPreferences(): PushPreferences {
  try {
    const raw = safeStorage.getItem(PREFS_STORAGE_KEY);
    let granted = false;
    try {
      granted = browserFeatures.hasNotifications() && Notification.permission === 'granted';
    } catch {
      granted = false;
    }
    if (!raw) return { ...DEFAULT_PUSH_PREFERENCES, browserPushGranted: granted };
    const parsed = JSON.parse(raw) as Partial<PushPreferences>;
    return {
      ...DEFAULT_PUSH_PREFERENCES,
      ...parsed,
      browserPushGranted: granted,
    };
  } catch {
    return DEFAULT_PUSH_PREFERENCES;
  }
}

export function savePushPreferences(prefs: PushPreferences): void {
  try {
    safeStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadAlertLogs(): PushAlertLog[] {
  try {
    const raw = safeStorage.getItem(ALERTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PushAlertLog[]) : [];
  } catch {
    return [];
  }
}

export function saveAlertLogs(logs: PushAlertLog[]): void {
  try {
    safeStorage.setItem(ALERTS_STORAGE_KEY, JSON.stringify(logs.slice(0, 60)));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSeenAlertIds(): Set<string> {
  try {
    const raw = safeStorage.getItem(SEEN_ALERT_IDS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed as string[]) : new Set();
  } catch {
    return new Set();
  }
}

export function saveSeenAlertIds(ids: Set<string>): void {
  try {
    const arr = Array.from(ids).slice(-350);
    safeStorage.setItem(SEEN_ALERT_IDS_KEY, JSON.stringify(arr));
  } catch {
    // Ignore storage quota errors
  }
}

export async function registerNotificationWorker(): Promise<ServiceWorkerRegistration | null> {
  if (!browserFeatures.hasServiceWorker()) {
    return null;
  }
  try {
    return await navigator.serviceWorker.register('/sw.js', { scope: '/' });
  } catch {
    return null;
  }
}

export async function requestBrowserPushPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (!browserFeatures.hasNotifications()) {
    return 'unsupported';
  }
  try {
    if (Notification.permission === 'granted') {
      return 'granted';
    }
    if (typeof Notification.requestPermission !== 'function') {
      return Notification.permission;
    }

    // Supports both Promise-based modern browsers and callback-based legacy Safari
    return await new Promise<NotificationPermission>((resolve) => {
      let settled = false;
      const done = (result: NotificationPermission) => {
        if (!settled) {
          settled = true;
          resolve(result);
        }
      };

      try {
        const maybePromise = Notification.requestPermission((legacyPerm) => {
          done(legacyPerm);
        });
        if (maybePromise && typeof (maybePromise as Promise<NotificationPermission>).then === 'function') {
          (maybePromise as Promise<NotificationPermission>)
            .then((perm) => done(perm))
            .catch(() => done(Notification.permission));
        }
      } catch {
        done(Notification.permission);
      }
    });
  } catch {
    return 'default';
  }
}

function classifyArticleTrigger(article: NewsArticle): NotificationTriggerKind {
  const haystack = `${article.title} ${article.description}`.toLowerCase();
  if (/(golo|gol|goal|score|vence|vitória|win|defeat|empate|draw|resultado|placar|final)/i.test(haystack)) {
    return 'goals_results';
  }
  if (/(hoje|today|preview|antevisão|lineup|onze|escalação|kickoff|início|start|schedule)/i.test(haystack)) {
    return 'match_start';
  }
  return 'breaking_news';
}

export function matchArticleToPreferences(
  article: NewsArticle,
  prefs: PushPreferences,
  lang: SupportedLanguage = 'pt'
): string | null {
  if (!prefs.enabled) return null;

  if (prefs.languageFilter !== 'all' && article.language !== prefs.languageFilter) {
    return null;
  }

  const kwPrefix =
    lang === 'en' ? 'Keyword' : lang === 'fr' ? 'Mot-clé' : lang === 'es' ? 'Palabra clave' : 'Palavra-chave';

  const triggerKind = classifyArticleTrigger(article);
  if (prefs.triggerKinds.length > 0 && !prefs.triggerKinds.includes(triggerKind)) {
    // Still allow custom keyword matches even if trigger kind wasn't explicitly checked
    const haystack = `${article.title} ${article.description} ${article.competitionTag}`.toLowerCase();
    const matchedKeyword = prefs.customKeywords.find(
      (kw) => kw.trim().length > 0 && haystack.includes(kw.trim().toLowerCase())
    );
    if (!matchedKeyword) return null;
    return `${kwPrefix}: ${matchedKeyword}`;
  }

  const haystack = `${article.title} ${article.description} ${article.competitionTag}`.toLowerCase();
  const matchedKeyword = prefs.customKeywords.find(
    (kw) => kw.trim().length > 0 && haystack.includes(kw.trim().toLowerCase())
  );

  if (matchedKeyword) {
    return `${kwPrefix}: ${matchedKeyword}`;
  }

  if (prefs.modalities.includes(article.modality)) {
    const label = MODALITY_MAP[article.modality].label[lang];
    const prefix =
      triggerKind === 'goals_results'
        ? lang === 'en'
          ? 'Goals/Results'
          : lang === 'fr'
            ? 'Buts/Résultats'
            : lang === 'es'
              ? 'Goles/Resultados'
              : 'Golos/Resultados'
        : triggerKind === 'match_start'
          ? lang === 'en'
            ? 'Kickoff'
            : lang === 'fr'
              ? 'Coup d’envoi'
              : lang === 'es'
                ? 'Inicio'
                : 'Início de Jogo'
          : lang === 'en'
            ? 'News'
            : lang === 'fr'
              ? 'Info'
              : lang === 'es'
                ? 'Noticia'
                : 'Notícia';
    return `${prefix} · ${label}`;
  }

  return null;
}

export async function dispatchBrowserPush(
  article: NewsArticle,
  reason: string,
  lang: SupportedLanguage = 'pt'
): Promise<boolean> {
  if (!browserFeatures.hasNotifications() || Notification.permission !== 'granted') {
    return false;
  }

  const modalityLabel = MODALITY_MAP[article.modality].label[lang];
  const title = `[${modalityLabel}] ${article.title}`;
  const body = `${article.sourceName} · ${reason}`;

  if (browserFeatures.hasServiceWorker()) {
    try {
      const reg = await navigator.serviceWorker.getRegistration('/sw.js');
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, {
          body,
          icon: '/pwa-192x192.png',
          badge: '/pwa-192x192.png',
          tag: `arenapress-${article.id}`,
          data: { url: article.link },
        });
        return true;
      }
    } catch {
      // Fallback to standard Notification API below (e.g. Firefox private mode or restricted SW context)
    }
  }

  try {
    const notif = new Notification(title, {
      body,
      icon: '/pwa-192x192.png',
      tag: `arenapress-${article.id}`,
    });
    notif.onclick = () => {
      try {
        window.focus();
        const a = document.createElement('a');
        a.href = article.link;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        notif.close();
      } catch {
        // Ignore navigation errors
      }
    };
    return true;
  } catch {
    return false;
  }
}

let sharedAudioContext: AudioContext | null = null;

export function playSubtleAlertTone(): void {
  try {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!sharedAudioContext || sharedAudioContext.state === 'closed') {
      sharedAudioContext = new AudioCtx();
    }
    const ctx = sharedAudioContext;
    if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
      void ctx.resume().catch(() => undefined);
    }

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.18);
  } catch {
    // Ignore autoplay/audio restriction errors across Safari/Chrome/Firefox
  }
}
