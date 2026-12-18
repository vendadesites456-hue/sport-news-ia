import { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Bookmark,
  Check,
  CheckCircle2,
  Clock,
  Globe,
  Moon,
  Plus,
  ShieldCheck,
  Sun,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  MODALITIES,
  MODALITY_MAP,
  type AdMobConfigStatus,
  type ModalityId,
  type NewsArticle,
  type NotificationTriggerKind,
  type PushAlertLog,
  type PushPreferences,
  type SupportedLanguage,
} from '../shared/types.ts';
import { formatRelativeTimePt } from '../utils/formatters.ts';
import {
  getApiBaseUrl,
  getSavedBackendUrl,
  isNativeAndroidShell,
  setSavedBackendUrl,
} from '../utils/apiClient.ts';
import { UI_STRINGS } from '../utils/i18n.ts';
import { PWAInstallButton } from './PWAInstallBanner.tsx';

export interface ReadHistoryItem {
  article: NewsArticle;
  readAt: string;
}

interface ProfileViewProps {
  language: SupportedLanguage;
  onChangeLanguage: (lang: SupportedLanguage) => void;
  isDark: boolean;
  onToggleDark: () => void;
  savedArticles: NewsArticle[];
  onRemoveSaved: (article: NewsArticle) => void;
  readHistory: ReadHistoryItem[];
  onClearHistory: () => void;
  onOpenArticle: (article: NewsArticle) => void;
  pushPrefs: PushPreferences;
  onUpdatePushPrefs: (next: PushPreferences) => void;
  permissionStatus: NotificationPermission | 'unsupported';
  onRequestBrowserPermission: () => Promise<void>;
  alertLogs: PushAlertLog[];
  onMarkAllAlertsRead: () => void;
  onClearAlertLogs: () => void;
  onTestPush: () => void;
  adMobStatus: AdMobConfigStatus | null;
}

export function ProfileView({
  language,
  onChangeLanguage,
  isDark,
  onToggleDark,
  savedArticles,
  onRemoveSaved,
  readHistory,
  onClearHistory,
  onOpenArticle,
  pushPrefs,
  onUpdatePushPrefs,
  permissionStatus,
  onRequestBrowserPermission,
  alertLogs,
  onMarkAllAlertsRead,
  onClearAlertLogs,
  onTestPush,
  adMobStatus,
}: ProfileViewProps) {
  const [subTab, setSubTab] = useState<'notifications' | 'favorites' | 'history' | 'settings'>(
    'notifications'
  );
  const [keywordInput, setKeywordInput] = useState('');
  const [backendUrlInput, setBackendUrlInput] = useState(() => getSavedBackendUrl());
  const [backendSavedToast, setBackendSavedToast] = useState(false);
  const t = UI_STRINGS[language];

  const unreadCount = alertLogs.filter((a) => !a.read).length;

  const toggleModality = (id: ModalityId) => {
    const exists = pushPrefs.modalities.includes(id);
    onUpdatePushPrefs({
      ...pushPrefs,
      modalities: exists
        ? pushPrefs.modalities.filter((m) => m !== id)
        : [...pushPrefs.modalities, id],
    });
  };

  const toggleTriggerKind = (kind: NotificationTriggerKind) => {
    const exists = pushPrefs.triggerKinds.includes(kind);
    onUpdatePushPrefs({
      ...pushPrefs,
      triggerKinds: exists
        ? pushPrefs.triggerKinds.filter((k) => k !== kind)
        : [...pushPrefs.triggerKinds, kind],
    });
  };

  const handleAddKeyword = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = keywordInput.trim();
    if (!cleaned) return;
    if (!pushPrefs.customKeywords.some((k) => k.toLowerCase() === cleaned.toLowerCase())) {
      onUpdatePushPrefs({
        ...pushPrefs,
        customKeywords: [...pushPrefs.customKeywords, cleaned],
      });
    }
    setKeywordInput('');
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-neutral-200 dark:border-neutral-800">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-neutral-950 dark:text-neutral-50">
            {t.profileTitle}
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Gerencie alertas desportivos, favoritos, histórico de leitura, idioma e estado Play Store / AdMob.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <PWAInstallButton language={language} />
          <button
            type="button"
            onClick={onToggleDark}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200"
          >
            {isDark ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5" />}
            <span>{isDark ? t.lightMode : t.darkMode}</span>
          </button>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1 bg-neutral-100 dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800">
        <button
          type="button"
          onClick={() => setSubTab('notifications')}
          className={`py-2 px-3 text-xs font-semibold rounded-lg transition-colors font-mono-tabular ${
            subTab === 'notifications'
              ? 'bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs'
              : 'text-neutral-600 dark:text-neutral-400'
          }`}
        >
          {t.notificationsTab} ({unreadCount})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('favorites')}
          className={`py-2 px-3 text-xs font-semibold rounded-lg transition-colors font-mono-tabular ${
            subTab === 'favorites'
              ? 'bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs'
              : 'text-neutral-600 dark:text-neutral-400'
          }`}
        >
          {t.favoritesTab} ({savedArticles.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('history')}
          className={`py-2 px-3 text-xs font-semibold rounded-lg transition-colors font-mono-tabular ${
            subTab === 'history'
              ? 'bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs'
              : 'text-neutral-600 dark:text-neutral-400'
          }`}
        >
          {t.historyTab} ({readHistory.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('settings')}
          className={`py-2 px-3 text-xs font-semibold rounded-lg transition-colors ${
            subTab === 'settings'
              ? 'bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs'
              : 'text-neutral-600 dark:text-neutral-400'
          }`}
        >
          {t.settingsTab}
        </button>
      </div>

      {/* Tab 1: Notifications */}
      {subTab === 'notifications' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-6">
            {/* Browser Push Status */}
            <div className="p-5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131922] space-y-3">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <h2 className="font-display text-base font-bold text-neutral-950 dark:text-white">
                  Alertas Push em Tempo Real
                </h2>
              </div>
              <p className="text-xs text-neutral-600 dark:text-neutral-400">
                {permissionStatus === 'granted'
                  ? 'Notificações do navegador ativas. Receberá alertas das suas modalidades favoritas mesmo em segundo plano.'
                  : permissionStatus === 'denied'
                    ? 'Permissão bloqueada no navegador. Os alertas continuam disponíveis na caixa abaixo.'
                    : 'Ative as notificações do navegador para receber alertas imediatos de golos, início de jogos e notícias urgentes.'}
              </p>
              <div className="flex flex-wrap gap-2">
                {permissionStatus === 'default' && (
                  <button
                    type="button"
                    onClick={() => void onRequestBrowserPermission()}
                    className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors"
                  >
                    Ativar notificações do navegador
                  </button>
                )}
                <button
                  type="button"
                  onClick={onTestPush}
                  className="px-4 py-2 text-xs font-medium border border-neutral-300 dark:border-neutral-700 rounded-lg text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                >
                  Testar alerta com notícia atual
                </button>
              </div>
            </div>

            {/* Trigger Types */}
            <div className="p-5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131922] space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-neutral-900 dark:text-neutral-100">
                  Tipos de Alerta Desportivo
                </h3>
                <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pushPrefs.enabled}
                    onChange={(e) =>
                      onUpdatePushPrefs({ ...pushPrefs, enabled: e.target.checked })
                    }
                    className="w-4 h-4 accent-emerald-700"
                  />
                  <span>Ativar sistema</span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {(
                  [
                    { id: 'goals_results', label: 'Golos e Resultados' },
                    { id: 'breaking_news', label: 'Notícias Importantes' },
                    { id: 'match_start', label: 'Início de Jogos' },
                  ] as const
                ).map((item) => {
                  const active = pushPrefs.triggerKinds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleTriggerKind(item.id)}
                      className={`flex items-center justify-between p-3 rounded-lg border text-xs font-semibold transition-colors ${
                        active
                          ? 'border-emerald-700 bg-emerald-700/10 text-emerald-900 dark:text-emerald-300'
                          : 'border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400'
                      }`}
                    >
                      <span>{item.label}</span>
                      {active && <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />}
                    </button>
                  );
                })}
              </div>

              <label className="flex items-center justify-between pt-2 border-t border-neutral-100 dark:border-neutral-800 text-xs cursor-pointer">
                <span className="inline-flex items-center gap-2 text-neutral-700 dark:text-neutral-300">
                  {pushPrefs.soundEnabled ? (
                    <Volume2 className="w-4 h-4 text-emerald-700" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-neutral-400" />
                  )}
                  Sinal sonoro discreto nos alertas
                </span>
                <input
                  type="checkbox"
                  checked={pushPrefs.soundEnabled}
                  onChange={(e) =>
                    onUpdatePushPrefs({ ...pushPrefs, soundEnabled: e.target.checked })
                  }
                  className="w-4 h-4 accent-emerald-700"
                />
              </label>
            </div>

            {/* Favorite Modalities (All 12) */}
            <div className="p-5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131922] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-neutral-900 dark:text-neutral-100">
                  Modalidades Favoritas (12)
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    const all = pushPrefs.modalities.length === MODALITIES.length;
                    onUpdatePushPrefs({
                      ...pushPrefs,
                      modalities: all ? [] : MODALITIES.map((m) => m.id),
                    });
                  }}
                  className="text-xs font-semibold text-emerald-700 dark:text-emerald-400"
                >
                  {pushPrefs.modalities.length === MODALITIES.length
                    ? 'Desmarcar todas'
                    : 'Selecionar todas'}
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {MODALITIES.map((mod) => {
                  const active = pushPrefs.modalities.includes(mod.id);
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => toggleModality(mod.id)}
                      className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg border text-xs font-medium transition-colors ${
                        active
                          ? 'border-emerald-700 bg-emerald-700/10 text-neutral-950 dark:text-white font-semibold'
                          : 'border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400'
                      }`}
                    >
                      <span className="truncate">{mod.label[language]}</span>
                      {active && <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Keywords */}
            <div className="p-5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131922] space-y-3">
              <h3 className="font-display text-sm font-bold text-neutral-900 dark:text-neutral-100">
                Equipas, Jogadores e Competições Seguidas
              </h3>
              <form onSubmit={handleAddKeyword} className="flex gap-2">
                <input
                  type="text"
                  value={keywordInput}
                  onChange={(e) => setKeywordInput(e.target.value)}
                  placeholder="Ex: Petro de Luanda, Benfica, Lakers, Alcaraz..."
                  className="flex-1 px-3 py-2 text-xs rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Seguir
                </button>
              </form>
              <div className="flex flex-wrap gap-2">
                {pushPrefs.customKeywords.map((kw) => (
                  <button
                    key={kw}
                    type="button"
                    onClick={() =>
                      onUpdatePushPrefs({
                        ...pushPrefs,
                        customKeywords: pushPrefs.customKeywords.filter((k) => k !== kw),
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800/80"
                  >
                    <span>{kw}</span>
                    <X className="w-3 h-3 text-neutral-400" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Alert Inbox */}
          <div className="lg:col-span-5">
            <div className="p-5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131922] space-y-4">
              <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
                <h3 className="font-display text-base font-bold text-neutral-950 dark:text-white">
                  Alertas Recebidos
                </h3>
                {alertLogs.length > 0 && (
                  <div className="flex items-center gap-3 text-xs">
                    <button
                      type="button"
                      onClick={onMarkAllAlertsRead}
                      className="font-medium text-emerald-700 dark:text-emerald-400"
                    >
                      Marcar lidos
                    </button>
                    <button
                      type="button"
                      onClick={onClearAlertLogs}
                      className="text-neutral-500 hover:text-rose-600"
                    >
                      Limpar
                    </button>
                  </div>
                )}
              </div>

              {alertLogs.length === 0 ? (
                <p className="py-8 text-center text-xs text-neutral-500 dark:text-neutral-400">
                  Ainda não foram recebidos alertas nesta sessão. Use o botão de teste para validar.
                </p>
              ) : (
                <div className="divide-y divide-neutral-200 dark:divide-neutral-800 max-h-[540px] overflow-y-auto">
                  {alertLogs.map((log) => (
                    <button
                      key={log.id}
                      type="button"
                      onClick={() => onOpenArticle(log.article)}
                      className={`w-full py-3 text-left space-y-1 hover:bg-neutral-50 dark:hover:bg-neutral-900/40 px-2 -mx-2 rounded-lg transition-colors ${
                        !log.read ? 'font-medium' : 'opacity-75'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                          {log.matchedReason}
                        </span>
                        <span className="font-mono-tabular text-neutral-400">
                          {formatRelativeTimePt(log.triggeredAt)}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm font-semibold text-neutral-900 dark:text-neutral-100 line-clamp-2">
                        {log.article.title}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Favorites */}
      {subTab === 'favorites' && (
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131922] p-5">
          {savedArticles.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <Bookmark className="w-7 h-7 mx-auto text-neutral-400" />
              <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                Nenhuma notícia guardada nos favoritos
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Guarde qualquer notícia desportiva para consultar rapidamente mais tarde.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {savedArticles.map((art) => (
                <div key={art.id} className="py-4 flex items-start justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => onOpenArticle(art)}
                    className="text-left flex-1 min-w-0 space-y-1"
                  >
                    <div className="text-xs text-neutral-500 dark:text-neutral-400">
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        {MODALITY_MAP[art.modality].label[language]}
                      </span>
                      {' · '}
                      <span>{art.sourceName}</span>
                      {' · '}
                      <span className="font-mono-tabular">{formatRelativeTimePt(art.pubDate)}</span>
                    </div>
                    <h3 className="font-display text-base font-bold text-neutral-950 dark:text-white hover:text-emerald-700">
                      {art.title}
                    </h3>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveSaved(art)}
                    aria-label="Remover dos favoritos"
                    className="p-2 text-neutral-400 hover:text-rose-600 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Reading History */}
      {subTab === 'history' && (
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131922] p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
            <h2 className="font-display text-base font-bold text-neutral-950 dark:text-white">
              Histórico de Notícias Lidas
            </h2>
            {readHistory.length > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                className="text-xs font-medium text-neutral-500 hover:text-rose-600"
              >
                Limpar histórico
              </button>
            )}
          </div>

          {readHistory.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <Clock className="w-7 h-7 mx-auto text-neutral-400" />
              <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                O seu histórico de leitura está vazio
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                As notícias que abrir para leitura ficam registadas aqui automaticamente.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {readHistory.map((item) => (
                <button
                  key={`${item.article.id}-${item.readAt}`}
                  type="button"
                  onClick={() => onOpenArticle(item.article)}
                  className="w-full py-3.5 text-left space-y-1 hover:bg-neutral-50 dark:hover:bg-neutral-900/40 px-2 -mx-2 rounded-lg transition-colors"
                >
                  <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
                    <span>
                      {MODALITY_MAP[item.article.modality].label[language]} · {item.article.sourceName}
                    </span>
                    <span className="font-mono-tabular">
                      Lida {formatRelativeTimePt(item.readAt)}
                    </span>
                  </div>
                  <p className="font-display text-sm font-bold text-neutral-950 dark:text-white">
                    {item.article.title}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Language, PWA & Google AdMob Diagnostics */}
      {subTab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Language & Appearance */}
          <div className="p-5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131922] space-y-4">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-blue-700 dark:text-blue-400" />
              <h2 className="font-display text-base font-bold text-neutral-950 dark:text-white">
                Idioma da Interface
              </h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: 'pt', label: 'Português' },
                  { id: 'en', label: 'English' },
                  { id: 'fr', label: 'Français' },
                  { id: 'es', label: 'Español' },
                ] as const
              ).map((lang) => (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => onChangeLanguage(lang.id)}
                  className={`py-2 px-3 rounded-lg border text-xs font-semibold transition-colors ${
                    language === lang.id
                      ? 'border-emerald-700 bg-emerald-700 text-white'
                      : 'border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>

            <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800 space-y-2">
              <h3 className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Preparação Google Play Store (PWA / TWA)
              </h3>
              <ul className="text-xs text-neutral-600 dark:text-neutral-400 space-y-1.5">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Web App Manifest (`SportsNewsIA`) e Service Worker offline ativos</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Ícones PNG 192x192, 512x512, maskable e Apple Touch configurados</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Modelo `/.well-known/assetlinks.json` pronto para assinatura SHA-256 TWA</span>
                </li>
              </ul>
            </div>

            <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                  Servidor Backend para APK Android (Capacitor)
                </h3>
                <span className="text-[11px] font-mono-tabular text-neutral-500">
                  {isNativeAndroidShell() ? 'Android Nativo' : 'Web Browser'}
                </span>
              </div>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                Ao gerar o APK no Android Studio, indique aqui (ou em VITE_API_BASE_URL) o endereço HTTPS do seu servidor publicado para o APK carregar as notícias.
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSavedBackendUrl(backendUrlInput);
                  setBackendSavedToast(true);
                  setTimeout(() => setBackendSavedToast(false), 2500);
                }}
                className="flex gap-2"
              >
                <input
                  type="url"
                  value={backendUrlInput}
                  onChange={(e) => setBackendUrlInput(e.target.value)}
                  placeholder={getApiBaseUrl() || 'https://seu-servidor-publicado.run.app'}
                  className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-700 text-white hover:bg-emerald-800 whitespace-nowrap"
                >
                  {backendSavedToast ? 'Guardado' : 'Guardar URL'}
                </button>
              </form>
            </div>
          </div>

          {/* Google AdMob Validation Panel */}
          <div className="p-5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131922] space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <h2 className="font-display text-base font-bold text-neutral-950 dark:text-white">
                Validação Google AdMob
              </h2>
            </div>

            <div className="p-3.5 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 text-amber-950 dark:text-amber-200 text-xs space-y-1.5">
              <div className="flex items-center gap-1.5 font-semibold">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>Verificação do identificador fornecido</span>
              </div>
              <p>
                O código <span className="font-mono-tabular font-semibold">pub_1879d17795b24cc2b5e296f76bf52b27</span> corresponde a uma chave da API <strong>NewsData.io</strong> (mantida apenas no servidor de notícias). IDs oficiais do Google AdMob seguem os formatos{' '}
                <span className="font-mono-tabular">ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY</span> (App ID) e{' '}
                <span className="font-mono-tabular">ca-app-pub-XXXXXXXXXXXXXXXX/ZZZZZZZZZZ</span> (Bloco de anúncio).
              </p>
            </div>

            <dl className="divide-y divide-neutral-200 dark:divide-neutral-800 text-xs">
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-neutral-600 dark:text-neutral-400">ADMOB_APP_ID</dt>
                <dd className="font-mono-tabular font-semibold">
                  {adMobStatus?.appIdValid ? (
                    <span className="text-emerald-600">Válido</span>
                  ) : adMobStatus?.hasAppId ? (
                    <span className="text-rose-600">Formato inválido</span>
                  ) : (
                    <span className="text-neutral-500">Não configurado</span>
                  )}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-neutral-600 dark:text-neutral-400">ADMOB_BANNER_UNIT_ID</dt>
                <dd className="font-mono-tabular font-semibold">
                  {adMobStatus?.bannerUnitIdValid ? (
                    <span className="text-emerald-600">Válido</span>
                  ) : adMobStatus?.hasBannerUnitId ? (
                    <span className="text-rose-600">Formato inválido</span>
                  ) : (
                    <span className="text-neutral-500">Não configurado</span>
                  )}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-neutral-600 dark:text-neutral-400">ADMOB_INTERSTITIAL_UNIT_ID</dt>
                <dd className="font-mono-tabular font-semibold">
                  {adMobStatus?.interstitialUnitIdValid ? (
                    <span className="text-emerald-600">Válido</span>
                  ) : adMobStatus?.hasInterstitialUnitId ? (
                    <span className="text-rose-600">Formato inválido</span>
                  ) : (
                    <span className="text-neutral-500">Não configurado</span>
                  )}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </section>
  );
}
