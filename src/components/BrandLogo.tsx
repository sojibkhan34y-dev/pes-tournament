import { useSite } from '@/src/contexts/SiteContext';
import { OFFICIAL_LOGO_PATH, sanitizeExternalUrl } from '@/src/lib/supabase';

interface BrandLogoProps {
  className?: string;
  sizeClass?: string;
  showWordmark?: boolean;
  wordmarkClassName?: string;
}

/**
 * Renders the official uploaded PNG logo preserving exact proportions and transparency
 * (object-contain, no cropping, no distortion, no recoloring).
 */
export function BrandLogo({
  className = '',
  sizeClass = 'h-9 w-auto',
  showWordmark = true,
  wordmarkClassName = 'text-lg font-display font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap truncate',
}: BrandLogoProps) {
  const { branding, website } = useSite();
  const logoSrc = sanitizeExternalUrl(branding.logo_url) || OFFICIAL_LOGO_PATH;
  const siteName = website.website_name || 'PES tournament';

  return (
    <span className={`inline-flex items-center gap-2 sm:gap-2.5 min-w-0 ${className}`}>
      <img
        src={logoSrc}
        alt={`${siteName} official logo`}
        referrerPolicy="no-referrer"
        className={`${sizeClass} object-contain shrink-0 select-none`}
      />
      {showWordmark && <span className={wordmarkClassName}>{siteName}</span>}
    </span>
  );
}
