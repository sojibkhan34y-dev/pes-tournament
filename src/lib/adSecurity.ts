import type { AdDeviceTarget, AdPlacement, Advertisement } from '@/src/types/database';

export interface AdPlacementMeta {
  value: AdPlacement;
  label: string;
  description: string;
  sizeHint: string;
  containerHeightClass: string;
}

export const AD_PLACEMENTS: AdPlacementMeta[] = [
  {
    value: 'homepage_top_banner',
    label: 'Homepage Top Banner',
    description: 'Full-width leaderboard slot at the top of the Homepage.',
    sizeHint: '728×90 / 970×90 desktop · 320×50 mobile',
    containerHeightClass: 'min-h-[70px] h-[96px] sm:h-[110px]',
  },
  {
    value: 'homepage_content',
    label: 'Homepage Content Section',
    description: 'Mid-page banner between tournaments and live matches on the Homepage.',
    sizeHint: '728×90 / Responsive native banner',
    containerHeightClass: 'min-h-[90px] h-[110px] sm:h-[130px]',
  },
  {
    value: 'below_navigation',
    label: 'Below Navigation',
    description: 'Global banner positioned directly beneath the top navigation bar on public pages.',
    sizeHint: '728×90 / 320×50 responsive strip',
    containerHeightClass: 'min-h-[60px] h-[90px] sm:h-[100px]',
  },
  {
    value: 'between_tournaments',
    label: 'Between Tournament Cards',
    description: 'Inserted inline between tournament rows on Homepage and Tournaments catalog.',
    sizeHint: '728×90 / Responsive in-feed unit',
    containerHeightClass: 'min-h-[90px] h-[110px] sm:h-[130px]',
  },
  {
    value: 'tournament_details',
    label: 'Tournament Details Page',
    description: 'Dedicated banner on individual tournament detail pages below the header.',
    sizeHint: '728×90 / 468×60 responsive banner',
    containerHeightClass: 'min-h-[80px] h-[105px] sm:h-[120px]',
  },
  {
    value: 'sidebar',
    label: 'Sidebar Advertisement',
    description: 'Vertical/rectangle unit placed inside homepage and tournament side columns.',
    sizeHint: '300×250 medium rectangle',
    containerHeightClass: 'min-h-[220px] h-[260px]',
  },
  {
    value: 'dashboard',
    label: 'Dashboard Advertisement',
    description: 'Displayed on the player Dashboard Overview (never rendered in Admin Panel).',
    sizeHint: '728×90 / 320×100 player banner',
    containerHeightClass: 'min-h-[84px] h-[105px] sm:h-[120px]',
  },
  {
    value: 'footer',
    label: 'Footer Advertisement',
    description: 'Displayed directly above the site footer across public pages.',
    sizeHint: '728×90 / Responsive footer leaderboard',
    containerHeightClass: 'min-h-[70px] h-[96px] sm:h-[110px]',
  },
  {
    value: 'responsive_mobile',
    label: 'Responsive Mobile Advertisement',
    description: 'Shown exclusively on mobile viewports (< 768px).',
    sizeHint: '320×50 / 320×100 mobile unit',
    containerHeightClass: 'min-h-[60px] h-[104px]',
  },
  {
    value: 'responsive_desktop',
    label: 'Responsive Desktop Advertisement',
    description: 'Shown exclusively on tablet and desktop viewports (>= 768px).',
    sizeHint: '728×90 / 970×90 desktop unit',
    containerHeightClass: 'min-h-[90px] h-[110px]',
  },
];

export function getPlacementMeta(placement: AdPlacement): AdPlacementMeta {
  return AD_PLACEMENTS.find((p) => p.value === placement) || AD_PLACEMENTS[0];
}

export interface AdCodeInspection {
  scripts: number;
  iframes: number;
  links: number;
  images: number;
  hosts: string[];
}

export function inspectAdCode(adCode: string): AdCodeInspection {
  const empty: AdCodeInspection = { scripts: 0, iframes: 0, links: 0, images: 0, hosts: [] };
  if (!adCode.trim() || typeof DOMParser === 'undefined') return empty;

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(adCode, 'text/html');
    const scripts = doc.querySelectorAll('script').length;
    const iframes = doc.querySelectorAll('iframe').length;
    const links = doc.querySelectorAll('a').length;
    const images = doc.querySelectorAll('img').length;

    const hostSet = new Set<string>();
    const urlNodes = doc.querySelectorAll('[src], [href]');
    urlNodes.forEach((node) => {
      const raw = node.getAttribute('src') || node.getAttribute('href') || '';
      const trimmed = raw.trim();
      if (!trimmed) return;
      const normalized = trimmed.startsWith('//') ? `https:${trimmed}` : trimmed;
      try {
        const parsed = new URL(normalized);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
          hostSet.add(parsed.hostname);
        }
      } catch {
        // Ignore relative or inline non-URL attributes
      }
    });

    return {
      scripts,
      iframes,
      links,
      images,
      hosts: Array.from(hostSet).slice(0, 8),
    };
  } catch {
    return empty;
  }
}

export function validateAdInput(input: {
  name: string;
  provider_name: string;
  ad_code: string;
  placement: AdPlacement;
  device_target: AdDeviceTarget;
  start_date: string | null;
  end_date: string | null;
}): string | null {
  const trimmedName = input.name.trim();
  const trimmedProvider = input.provider_name.trim();
  const trimmedCode = input.ad_code.trim();

  if (!trimmedName) return 'Advertisement name is required.';
  if (trimmedName.length > 120) return 'Advertisement name must be 120 characters or fewer.';
  if (trimmedProvider.length > 80) return 'Provider name must be 80 characters or fewer.';
  if (!trimmedCode) return 'External ad code is required.';
  if (trimmedCode.length > 20000) return 'Ad code must be 20,000 characters or fewer.';

  if (!AD_PLACEMENTS.some((p) => p.value === input.placement)) {
    return 'Invalid advertisement placement selected.';
  }
  if (!['mobile', 'desktop', 'both'].includes(input.device_target)) {
    return 'Invalid device target selected.';
  }

  // Block legacy plugin/dangerous schemes and top-level meta refresh redirects
  const forbiddenPatterns: { pattern: RegExp; reason: string }[] = [
    { pattern: /<\s*(object|embed|applet)\b/i, reason: 'Legacy <object>, <embed>, and <applet> tags are not allowed.' },
    { pattern: /<\s*meta[^>]+http-equiv\s*=\s*["']?\s*refresh/i, reason: 'Meta refresh redirects are not permitted in ad snippets.' },
    { pattern: /\b(javascript|vbscript):/i, reason: 'javascript: and vbscript: URI schemes are blocked.' },
    { pattern: /data\s*:\s*text\/html/i, reason: 'data:text/html URIs are blocked.' },
  ];

  for (const rule of forbiddenPatterns) {
    if (rule.pattern.test(trimmedCode)) {
      return rule.reason;
    }
  }

  if (input.start_date && input.end_date) {
    const startMs = new Date(input.start_date).getTime();
    const endMs = new Date(input.end_date).getTime();
    if (Number.isNaN(startMs) || Number.isNaN(endMs)) {
      return 'Schedule dates must be valid date/time values.';
    }
    if (endMs <= startMs) {
      return 'End date must be later than the start date.';
    }
  }

  return null;
}

export function normalizeAdHtml(adCode: string): string {
  // Rewrite protocol-relative //cdn.example.com URLs to https:// so about:srcdoc frames resolve cleanly under HTTPS CSP
  return adCode
    .replace(/(src|href)\s*=\s*(["'])\/\//gi, '$1=$2https://')
    .replace(/<\s*base\b[^>]*>/gi, '')
    .replace(/<\s*meta[^>]+http-equiv\s*=\s*["']?\s*refresh[^>]*>/gi, '');
}

export function buildSandboxedAdSrcDoc(adCode: string): string {
  const safeCode = normalizeAdHtml(adCode.trim());
  const csp = [
    "default-src 'none'",
    "script-src https: 'unsafe-inline' 'unsafe-eval'",
    "style-src https: 'unsafe-inline'",
    'img-src https: data:',
    'frame-src https:',
    'connect-src https:',
    'font-src https: data:',
    'media-src https:',
    'form-action https:',
    "base-uri 'none'",
    "object-src 'none'",
  ].join('; ');

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="referrer" content="no-referrer" />
    <meta http-equiv="Content-Security-Policy" content="${csp}" />
    <style>
      *, *::before, *::after { box-sizing: border-box; }
      html, body {
        margin: 0;
        padding: 0;
        width: 100%;
        height: 100%;
        overflow: hidden;
        background: transparent;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: system-ui, -apple-system, sans-serif;
      }
      img, iframe, ins, div {
        max-width: 100%;
      }
    </style>
  </head>
  <body>
    ${safeCode}
  </body>
</html>`;
}

export function isAdCurrentlyScheduled(ad: Advertisement, nowMs: number = Date.now()): boolean {
  if (!ad.is_active) return false;
  if (ad.start_date) {
    const startMs = new Date(ad.start_date).getTime();
    if (!Number.isNaN(startMs) && nowMs < startMs) return false;
  }
  if (ad.end_date) {
    const endMs = new Date(ad.end_date).getTime();
    if (!Number.isNaN(endMs) && nowMs > endMs) return false;
  }
  return true;
}
