import { CircleDot, Disc, Dribbble, Home, Trophy, User } from 'lucide-react';
import type { SupportedLanguage } from '../shared/types.ts';
import { safeScrollToTop } from '../utils/browserCompat.ts';
import { UI_STRINGS } from '../utils/i18n.ts';
import type { AppTab } from './Header.tsx';

interface BottomNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  language: SupportedLanguage;
}

export function BottomNav({ activeTab, onSelectTab, language }: BottomNavProps) {
  const t = UI_STRINGS[language];

  const items: { id: AppTab; label: string; icon: typeof Home }[] = [
    { id: 'home', label: t.navHome, icon: Home },
    { id: 'futebol', label: t.navFootball, icon: Trophy },
    { id: 'basquetebol', label: t.navBasketball, icon: Dribbble },
    { id: 'tenis', label: t.navTennis, icon: Disc },
    { id: 'andebol', label: t.navHandball, icon: CircleDot },
    { id: 'perfil', label: t.navProfile, icon: User },
  ];

  return (
    <nav
      aria-label={t.bottomNavAria}
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-[#11161E]/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-6 items-center h-14">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                safeScrollToTop();
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 px-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                isActive
                  ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                  : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
              }`}
            >
              <Icon className="w-[18px] h-[18px]" strokeWidth={isActive ? 2.4 : 1.8} />
              <span className="text-[10px] leading-none truncate max-w-full">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
