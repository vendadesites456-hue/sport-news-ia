import type { AdMobConfigStatus } from '../shared/types.ts';

interface AdMobBannerSlotProps {
  status: AdMobConfigStatus | null;
  placement: 'feed-mid' | 'hub-footer';
}

export function AdMobBannerSlot({ status, placement }: AdMobBannerSlotProps) {
  // Only render an ad container when valid AdMob App ID + Banner Unit ID are configured on the server.
  if (!status || !status.configured || !status.bannerUnitIdValid || !status.bannerUnitId) {
    return null;
  }

  return (
    <aside
      aria-label="Espaço publicitário Google AdMob"
      data-admob-placement={placement}
      data-admob-unit-id={status.bannerUnitId}
      className="my-6 p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/60 flex flex-col items-center justify-center min-h-[76px] text-center"
    >
      <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
        Publicidade · Google AdMob
      </span>
      <span className="text-[11px] font-mono-tabular text-neutral-400 dark:text-neutral-500 mt-0.5">
        {status.bannerUnitId}
      </span>
    </aside>
  );
}
