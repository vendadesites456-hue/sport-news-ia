import type { SupportedLanguage } from '../shared/types.ts';
import { safeScrollToTop } from '../utils/browserCompat.ts';
import { UI_STRINGS } from '../utils/i18n.ts';

export type AppTab = 'home' | 'futebol' | 'basquetebol' | 'tenis' | 'andebol' | 'perfil';

interface HeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  unreadAlertsCount: number;
  onOpenNotifications: () => void;
  language: SupportedLanguage;
}

export function Header({
  activeTab,
  onSelectTab,
  unreadAlertsCount,
  onOpenNotifications,
  language,
}: HeaderProps) {
  const t = UI_STRINGS[language];

  const desktopLinks: { id: AppTab; label: string }[] = [
    { id: 'home', label: t.navHome },
    { id: 'futebol', label: t.navFootball },
    { id: 'basquetebol', label: t.navBasketball },
    { id: 'tenis', label: t.navTennis },
    { id: 'andebol', label: t.navHandball },
  ];

  return (
    <header className="sticky top-0 z-30 pt-[env(safe-area-inset-top)] border-b border-neutral-200 dark:border-neutral-800 bg-[#F7F8F6]/95 dark:bg-[#0B0F14]/95 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand logo + wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSelectTab('home');
            safeScrollToTop();
          }}
          className="inline-flex items-center gap-2.5 font-display text-lg sm:text-xl font-bold tracking-tight text-neutral-950 dark:text-neutral-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 rounded-md"
        >
          <img
            src="/assets/aistudio/image_251fe1e5__1__a87ad51c.jpg"
            alt="ArenaPress"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg object-cover bg-white border border-neutral-200 dark:border-neutral-700 shrink-0"
          />
          <span>ArenaPress</span>
        </a>

        {/* Zone 2: 5 concise single-line nav links on desktop */}
        <nav
          aria-label={t.mainNavAria}
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          {desktopLinks.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                  isActive
                    ? 'border-emerald-700 dark:border-emerald-500 text-neutral-950 dark:text-white font-semibold'
                    : 'border-transparent text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-neutral-100 hover:border-neutral-300 dark:hover:border-neutral-700'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenNotifications}
            className="px-3.5 sm:px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 dark:bg-emerald-600 dark:hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-emerald-700 dark:focus-visible:ring-offset-[#0B0F14]"
          >
            {unreadAlertsCount > 0 ? (
              <span className="font-mono-tabular">
                {t.navProfile} ({unreadAlertsCount})
              </span>
            ) : (
              t.navProfile
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
