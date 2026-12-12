import { useLocation } from 'react-router-dom';
import { useAds } from '@/src/contexts/AdsContext';
import { getPlacementMeta } from '@/src/lib/adSecurity';
import { SandboxedAdFrame } from '@/src/components/SandboxedAdFrame';
import type { AdDeviceTarget, AdPlacement } from '@/src/types/database';

interface AdSlotProps {
  placement: AdPlacement;
  className?: string;
}

const EXCLUDED_PATH_PREFIXES = [
  '/admin',
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
];

function getVisibilityClass(placement: AdPlacement, deviceTarget: AdDeviceTarget): string {
  if (placement === 'responsive_mobile') return 'block md:hidden';
  if (placement === 'responsive_desktop') return 'hidden md:block';
  if (deviceTarget === 'mobile') return 'block md:hidden';
  if (deviceTarget === 'desktop') return 'hidden md:block';
  return 'block';
}

export function AdSlot({ placement, className = '' }: AdSlotProps) {
  const { pathname } = useLocation();
  const { getAdsForPlacement } = useAds();

  // Never inject external ad scripts onto Admin or Auth routes
  if (EXCLUDED_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return null;
  }

  const matchedAds = getAdsForPlacement(placement);
  if (matchedAds.length === 0) {
    return null;
  }

  const meta = getPlacementMeta(placement);
  const allMobile =
    placement === 'responsive_mobile' ||
    matchedAds.every((ad) => ad.device_target === 'mobile');
  const allDesktop =
    placement === 'responsive_desktop' ||
    matchedAds.every((ad) => ad.device_target === 'desktop');
  const wrapperVisibility = allMobile
    ? 'md:hidden'
    : allDesktop
    ? 'hidden md:block'
    : '';

  return (
    <div
      className={`space-y-3 ${wrapperVisibility} ${className}`.trim()}
      aria-label={`Sponsored placement: ${meta.label}`}
    >
      {matchedAds.map((ad) => {
        const visibilityClass = getVisibilityClass(placement, ad.device_target);
        return (
          <aside
            key={ad.id}
            className={`${visibilityClass} relative overflow-hidden rounded-2xl liquid-glass-subtle p-2.5 sm:p-3`}
          >
            <div className="mb-1.5 flex items-center justify-between gap-2 px-1 text-[10px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
              <span>Sponsored</span>
              {ad.provider_name && <span className="truncate">{ad.provider_name}</span>}
            </div>
            <SandboxedAdFrame
              adCode={ad.ad_code}
              title={`Advertisement: ${ad.name}`}
              mode="live"
              heightClass={meta.containerHeightClass}
            />
          </aside>
        );
      })}
    </div>
  );
}
