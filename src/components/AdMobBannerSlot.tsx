import type { AdMobConfigStatus, SupportedLanguage } from '../shared/types.ts';
import { UI_STRINGS } from '../utils/i18n.ts';

interface AdMobBannerSlotProps {
  status: AdMobConfigStatus | null;
  placement: 'feed-mid' | 'hub-footer';
  language?: SupportedLanguage;
}

export function AdMobBannerSlot({ status, placement, language = 'pt' }: AdMobBannerSlotProps) {
  // Only render an ad container when valid AdMob App ID + Banner Unit ID are configured on the server.
  if (!status || !status.configured || !status.bannerUnitIdValid || !status.bannerUnitId) {
    return null;
  }

  const t = UI_STRINGS[language];

  return (
    <aside
      aria-label={t.adBannerLabel}
      data-admob-placement={placement}
      data-admob-unit-id={status.bannerUnitId}
      className="my-6 p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/60 flex flex-col items-center justify-center min-h-[76px] text-center"
    >
      <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
        {t.adBannerLabel}
      </span>
      <span className="text-[11px] font-mono-tabular text-neutral-400 dark:text-neutral-500 mt-0.5">
        {status.bannerUnitId}
      </span>
    </aside>
  );
}
