import { useId } from 'react';

interface Icon3DProps {
  className?: string;
}

/**
 * Consistent Apple-inspired dimensional 3D vector icons.
 * Every icon uses unique per-instance gradient IDs via React useId()
 * to avoid SVG gradient collisions when rendered multiple times on a page.
 */

export function Trophy3D({ className = 'h-7 w-7' }: Icon3DProps) {
  const id = useId();
  return (
    <svg viewBox="0 0 48 48" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-gold`} x1="10" y1="6" x2="38" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="48%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <linearGradient id={`${id}-base`} x1="16" y1="34" x2="32" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A78BFA" />
          <stop offset="100%" stopColor="#4F46E5" />
        </linearGradient>
        <linearGradient id={`${id}-shine`} x1="16" y1="8" x2="28" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <ellipse cx="24" cy="42.5" rx="11" ry="2.5" fill="#000000" fillOpacity="0.22" />
      <path
        d="M14 11H9C7.3 11 6 12.3 6 14V16C6 20.2 9.1 23.6 13.2 24.2L14 11Z"
        stroke={`url(#${id}-gold)`}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M34 11H39C40.7 11 42 12.3 42 14V16C42 20.2 38.9 23.6 34.8 24.2L34 11Z"
        stroke={`url(#${id}-gold)`}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13 8.5C13 7.1 14.1 6 15.5 6H32.5C33.9 6 35 7.1 35 8.5V18C35 24.6 30.1 30 24 30C17.9 30 13 24.6 13 18V8.5Z"
        fill={`url(#${id}-gold)`}
      />
      <path
        d="M15.5 8H23V26.5C18.8 25.5 15.5 21.8 15.5 17.5V8Z"
        fill={`url(#${id}-shine)`}
      />
      <rect x="21.5" y="29" width="5" height="7" rx="1.5" fill={`url(#${id}-gold)`} />
      <rect x="14.5" y="35.5" width="19" height="6.5" rx="3" fill={`url(#${id}-base)`} />
      <rect x="16" y="36.5" width="16" height="1.4" rx="0.7" fill="#FFFFFF" fillOpacity="0.45" />
    </svg>
  );
}

export function MatchBall3D({ className = 'h-7 w-7' }: Icon3DProps) {
  const id = useId();
  return (
    <svg viewBox="0 0 48 48" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-orb`} cx="35%" cy="28%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="42%" stopColor="#C7D2FE" />
          <stop offset="78%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#312E81" />
        </radialGradient>
        <linearGradient id={`${id}-ring`} x1="8" y1="8" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.2" />
        </linearGradient>
      </defs>
      <ellipse cx="24" cy="42.5" rx="12" ry="2.5" fill="#000000" fillOpacity="0.22" />
      <circle cx="24" cy="23" r="16.5" fill={`url(#${id}-orb)`} stroke={`url(#${id}-ring)`} strokeWidth="1.5" />
      <path d="M24 15.5L29.5 19.5L27.4 26H20.6L18.5 19.5L24 15.5Z" fill="#1E1B4B" fillOpacity="0.82" />
      <path d="M24 15.5V9M29.5 19.5L36.5 16.5M27.4 26L32.5 33M20.6 26L15.5 33M18.5 19.5L11.5 16.5" stroke="#312E81" strokeOpacity="0.55" strokeWidth="1.6" strokeLinecap="round" />
      <ellipse cx="18.5" cy="14" rx="5.5" ry="2.8" transform="rotate(-24 18.5 14)" fill="#FFFFFF" fillOpacity="0.65" />
    </svg>
  );
}

export function Users3D({ className = 'h-7 w-7' }: Icon3DProps) {
  const id = useId();
  return (
    <svg viewBox="0 0 48 48" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-front`} x1="10" y1="10" x2="30" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="55%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
        <linearGradient id={`${id}-back`} x1="22" y1="12" x2="42" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C4B5FD" />
          <stop offset="100%" stopColor="#6D28D9" />
        </linearGradient>
      </defs>
      <ellipse cx="24" cy="42" rx="14" ry="2.5" fill="#000000" fillOpacity="0.18" />
      <circle cx="32.5" cy="17" r="5.5" fill={`url(#${id}-back)`} />
      <path d="M24 36.5C24 31.3 28.2 27.5 33.2 27.5C38.2 27.5 42 31.3 42 36.5C42 37.9 40.9 39 39.5 39H26.5C25.1 39 24 37.9 24 36.5Z" fill={`url(#${id}-back)`} />
      <circle cx="19" cy="15.5" r="7" fill={`url(#${id}-front)`} />
      <circle cx="16.8" cy="13.2" r="2.2" fill="#FFFFFF" fillOpacity="0.45" />
      <path d="M7 37.2C7 30.8 12.2 26 19 26C25.8 26 31 30.8 31 37.2C31 38.8 29.8 40 28.2 40H9.8C8.2 40 7 38.8 7 37.2Z" fill={`url(#${id}-front)`} />
      <path d="M11 32C13 29.4 15.8 28 19 28C22.2 28 25 29.4 27 32" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function Calendar3D({ className = 'h-7 w-7' }: Icon3DProps) {
  const id = useId();
  return (
    <svg viewBox="0 0 48 48" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-body`} x1="8" y1="12" x2="40" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </linearGradient>
        <linearGradient id={`${id}-top`} x1="8" y1="9" x2="40" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A78BFA" />
          <stop offset="100%" stopColor="#6D28D9" />
        </linearGradient>
      </defs>
      <ellipse cx="24" cy="43" rx="13" ry="2.2" fill="#000000" fillOpacity="0.18" />
      <rect x="8" y="10" width="32" height="30" rx="8" fill={`url(#${id}-body)`} />
      <path d="M8 18C8 13.6 11.6 10 16 10H32C36.4 10 40 13.6 40 18V20H8V18Z" fill={`url(#${id}-top)`} />
      <rect x="15" y="6" width="4" height="8" rx="2" fill="#E2E8F0" />
      <rect x="29" y="6" width="4" height="8" rx="2" fill="#E2E8F0" />
      <rect x="14" y="24.5" width="5" height="5" rx="1.5" fill="#8B5CF6" />
      <rect x="21.5" y="24.5" width="5" height="5" rx="1.5" fill="#94A3B8" fillOpacity="0.55" />
      <rect x="29" y="24.5" width="5" height="5" rx="1.5" fill="#94A3B8" fillOpacity="0.55" />
      <rect x="14" y="31.5" width="5" height="5" rx="1.5" fill="#94A3B8" fillOpacity="0.55" />
      <rect x="21.5" y="31.5" width="5" height="5" rx="1.5" fill="#3B82F6" />
    </svg>
  );
}

export function LivePulse3D({ className = 'h-7 w-7' }: Icon3DProps) {
  const id = useId();
  return (
    <svg viewBox="0 0 48 48" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-core`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FDA4AF" />
          <stop offset="55%" stopColor="#F43F5E" />
          <stop offset="100%" stopColor="#9F1239" />
        </radialGradient>
      </defs>
      <circle cx="24" cy="24" r="18" stroke="#FB7185" strokeOpacity="0.28" strokeWidth="2.5" />
      <circle cx="24" cy="24" r="12.5" stroke="#FB7185" strokeOpacity="0.52" strokeWidth="2.5" />
      <circle cx="24" cy="24" r="7.5" fill={`url(#${id}-core)`} />
      <circle cx="21.8" cy="21.5" r="2.2" fill="#FFFFFF" fillOpacity="0.65" />
    </svg>
  );
}

export function Megaphone3D({ className = 'h-7 w-7' }: Icon3DProps) {
  const id = useId();
  return (
    <svg viewBox="0 0 48 48" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-cone`} x1="10" y1="12" x2="36" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C4B5FD" />
          <stop offset="55%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#4F46E5" />
        </linearGradient>
        <linearGradient id={`${id}-bell`} x1="30" y1="10" x2="40" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
      </defs>
      <path d="M13 28L16.5 39C17 40.2 18.2 41 19.5 41H20.5C21.8 41 22.7 39.8 22.3 38.5L19.5 28H13Z" fill="#4338CA" />
      <path d="M10 19.5C10 17.8 11.3 16.4 13 16.2L34 10.5C35.8 10 37.5 11.4 37.5 13.2V31.8C37.5 33.6 35.8 35 34 34.5L13 28.8C11.3 28.6 10 27.2 10 25.5V19.5Z" fill={`url(#${id}-cone)`} />
      <rect x="33" y="10.2" width="5.5" height="24.6" rx="2.75" fill={`url(#${id}-bell)`} />
      <path d="M41.5 17C43 18.8 43.8 20.8 43.8 22.5C43.8 24.2 43 26.2 41.5 28" stroke="#60A5FA" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M14 19L30 14.5" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function CreditCard3D({ className = 'h-7 w-7' }: Icon3DProps) {
  const id = useId();
  return (
    <svg viewBox="0 0 48 48" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-card`} x1="6" y1="11" x2="42" y2="37" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="52%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
        <linearGradient id={`${id}-chip`} x1="12" y1="22" x2="20" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
      <ellipse cx="24" cy="41.5" rx="15" ry="2.2" fill="#000000" fillOpacity="0.18" />
      <rect x="6" y="11" width="36" height="26" rx="6" fill={`url(#${id}-card)`} />
      <rect x="6" y="16" width="36" height="5" fill="#1E1B4B" fillOpacity="0.42" />
      <rect x="11.5" y="24" width="8.5" height="6.5" rx="1.8" fill={`url(#${id}-chip)`} />
      <rect x="24" y="26.5" width="12" height="2.4" rx="1.2" fill="#FFFFFF" fillOpacity="0.55" />
      <path d="M9 12.5H39" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export function Shield3D({ className = 'h-7 w-7' }: Icon3DProps) {
  const id = useId();
  return (
    <svg viewBox="0 0 48 48" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-shield`} x1="10" y1="6" x2="38" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C4B5FD" />
          <stop offset="48%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>
      </defs>
      <ellipse cx="24" cy="43" rx="10" ry="2" fill="#000000" fillOpacity="0.18" />
      <path
        d="M24 5.5L39 11.5V22.5C39 32.1 32.6 39.7 24 42.5C15.4 39.7 9 32.1 9 22.5V11.5L24 5.5Z"
        fill={`url(#${id}-shield)`}
      />
      <path
        d="M24 8L11.5 13V22.5C11.5 30.2 16.3 36.5 24 39.5V8Z"
        fill="#FFFFFF"
        fillOpacity="0.18"
      />
      <path
        d="M18 24.5L22.2 28.5L30.5 19.5"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Bell3D({ className = 'h-7 w-7' }: Icon3DProps) {
  const id = useId();
  return (
    <svg viewBox="0 0 48 48" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-bell`} x1="12" y1="8" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="52%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="39" r="3.5" fill="#B45309" />
      <path
        d="M24 7C17.4 7 12.5 12.1 12.5 18.8V26.2L9.5 31.2C8.9 32.2 9.6 33.5 10.8 33.5H37.2C38.4 33.5 39.1 32.2 38.5 31.2L35.5 26.2V18.8C35.5 12.1 30.6 7 24 7Z"
        fill={`url(#${id}-bell)`}
      />
      <path d="M16 18.5C16 14.3 18.8 11 22.5 10" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function Chart3D({ className = 'h-7 w-7' }: Icon3DProps) {
  const id = useId();
  return (
    <svg viewBox="0 0 48 48" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-b1`} x1="8" y1="22" x2="17" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
        <linearGradient id={`${id}-b2`} x1="19" y1="10" x2="29" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <linearGradient id={`${id}-b3`} x1="31" y1="16" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C4B5FD" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
      <ellipse cx="24" cy="42.5" rx="16" ry="2.2" fill="#000000" fillOpacity="0.16" />
      <rect x="8" y="21" width="9" height="19" rx="3.5" fill={`url(#${id}-b1)`} />
      <rect x="19.5" y="9" width="9" height="31" rx="3.5" fill={`url(#${id}-b2)`} />
      <rect x="31" y="16" width="9" height="24" rx="3.5" fill={`url(#${id}-b3)`} />
      <rect x="21" y="11" width="2.2" height="26" rx="1.1" fill="#FFFFFF" fillOpacity="0.4" />
    </svg>
  );
}

export function Settings3D({ className = 'h-7 w-7' }: Icon3DProps) {
  const id = useId();
  return (
    <svg viewBox="0 0 48 48" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-gear`} x1="10" y1="8" x2="38" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E2E8F0" />
          <stop offset="55%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
      </defs>
      <path
        d="M20.8 7.6C21.2 6.6 22.1 6 23.2 6H24.8C25.9 6 26.8 6.6 27.2 7.6L28.1 10.2C29.3 10.5 30.4 11 31.4 11.7L33.9 10.5C34.9 10 36 10.2 36.8 11L37.9 12.1C38.7 12.9 38.9 14 38.4 15L37.2 17.5C37.9 18.5 38.4 19.6 38.7 20.8L41.3 21.7C42.3 22.1 43 23 43 24.1V25.7C43 26.8 42.3 27.7 41.3 28.1L38.7 29C38.4 30.2 37.9 31.3 37.2 32.3L38.4 34.8C38.9 35.8 38.7 36.9 37.9 37.7L36.8 38.8C36 39.6 34.9 39.8 33.9 39.3L31.4 38.1C30.4 38.8 29.3 39.3 28.1 39.6L27.2 42.2C26.8 43.2 25.9 43.8 24.8 43.8H23.2C22.1 43.8 21.2 43.2 20.8 42.2L19.9 39.6C18.7 39.3 17.6 38.8 16.6 38.1L14.1 39.3C13.1 39.8 12 39.6 11.2 38.8L10.1 37.7C9.3 36.9 9.1 35.8 9.6 34.8L10.8 32.3C10.1 31.3 9.6 30.2 9.3 29L6.7 28.1C5.7 27.7 5 26.8 5 25.7V24.1C5 23 5.7 22.1 6.7 21.7L9.3 20.8C9.6 19.6 10.1 18.5 10.8 17.5L9.6 15C9.1 14 9.3 12.9 10.1 12.1L11.2 11C12 10.2 13.1 10 14.1 10.5L16.6 11.7C17.6 11 18.7 10.5 19.9 10.2L20.8 7.6Z"
        fill={`url(#${id}-gear)`}
      />
      <circle cx="24" cy="24.9" r="7.5" fill="#1E293B" />
      <circle cx="24" cy="24.9" r="4.5" fill="#8B5CF6" />
    </svg>
  );
}

export function Mail3D({ className = 'h-7 w-7' }: Icon3DProps) {
  const id = useId();
  return (
    <svg viewBox="0 0 48 48" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-env`} x1="6" y1="11" x2="42" y2="37" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C4B5FD" />
          <stop offset="52%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#4F46E5" />
        </linearGradient>
      </defs>
      <ellipse cx="24" cy="41" rx="15" ry="2.2" fill="#000000" fillOpacity="0.18" />
      <rect x="6" y="11" width="36" height="26" rx="6" fill={`url(#${id}-env)`} />
      <path d="M8.5 13.5L22.2 24.4C23.3 25.2 24.7 25.2 25.8 24.4L39.5 13.5" stroke="#FFFFFF" strokeOpacity="0.85" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function Phone3D({ className = 'h-7 w-7' }: Icon3DProps) {
  const id = useId();
  return (
    <svg viewBox="0 0 48 48" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-ph`} x1="10" y1="8" x2="38" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
      </defs>
      <rect x="8" y="8" width="32" height="32" rx="10" fill={`url(#${id}-ph)`} />
      <path
        d="M17.2 15.5C17.8 14.9 18.8 14.9 19.4 15.5L22 18.1C22.6 18.7 22.6 19.7 22 20.3L20.5 21.8C21.5 23.8 23.2 25.5 25.2 26.5L26.7 25C27.3 24.4 28.3 24.4 28.9 25L31.5 27.6C32.1 28.2 32.1 29.2 31.5 29.8L30.2 31.1C28.8 32.5 26.7 32.9 24.9 32.1C20.5 30.1 16.9 26.5 14.9 22.1C14.1 20.3 14.5 18.2 15.9 16.8L17.2 15.5Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function Palette3D({ className = 'h-7 w-7' }: Icon3DProps) {
  const id = useId();
  return (
    <svg viewBox="0 0 48 48" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-pal`} x1="8" y1="8" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E0E7FF" />
          <stop offset="100%" stopColor="#818CF8" />
        </linearGradient>
      </defs>
      <path
        d="M24 7C14.6 7 7 14.6 7 24C7 33.4 14.6 41 24 41C26.5 41 28.5 39 28.5 36.5C28.5 35.4 28.1 34.4 27.4 33.6C26.7 32.8 26.3 31.8 26.3 30.7C26.3 28.2 28.3 26.2 30.8 26.2H34.5C38.6 26.2 41.5 23.2 41.5 19.2C41.5 12.1 33.8 7 24 7Z"
        fill={`url(#${id}-pal)`}
      />
      <circle cx="15.5" cy="21" r="2.6" fill="#8B5CF6" />
      <circle cx="21" cy="14.5" r="2.6" fill="#3B82F6" />
      <circle cx="30" cy="14.5" r="2.6" fill="#F59E0B" />
      <circle cx="34.5" cy="20.5" r="2.4" fill="#10B981" />
    </svg>
  );
}

export function Dashboard3D({ className = 'h-7 w-7' }: Icon3DProps) {
  const id = useId();
  return (
    <svg viewBox="0 0 48 48" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-a`} x1="8" y1="8" x2="22" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C4B5FD" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
        <linearGradient id={`${id}-b`} x1="26" y1="8" x2="40" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
      </defs>
      <rect x="8" y="8" width="14" height="17" rx="4" fill={`url(#${id}-a)`} />
      <rect x="26" y="8" width="14" height="12" rx="4" fill={`url(#${id}-b)`} />
      <rect x="8" y="29" width="14" height="11" rx="4" fill={`url(#${id}-b)`} />
      <rect x="26" y="24" width="14" height="16" rx="4" fill={`url(#${id}-a)`} />
    </svg>
  );
}

export function Lock3D({ className = 'h-7 w-7' }: Icon3DProps) {
  const id = useId();
  return (
    <svg viewBox="0 0 48 48" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-lk`} x1="10" y1="18" x2="38" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A78BFA" />
          <stop offset="100%" stopColor="#4F46E5" />
        </linearGradient>
      </defs>
      <path d="M16 20V15C16 10.6 19.6 7 24 7C28.4 7 32 10.6 32 15V20" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
      <rect x="10" y="19" width="28" height="22" rx="6" fill={`url(#${id}-lk)`} />
      <circle cx="24" cy="29" r="3" fill="#FFFFFF" />
      <rect x="22.8" y="30" width="2.4" height="5" rx="1.2" fill="#FFFFFF" />
    </svg>
  );
}

export function AdCampaign3D({ className = 'h-7 w-7' }: Icon3DProps) {
  const id = useId();
  return (
    <svg viewBox="0 0 48 48" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-frame`} x1="6" y1="10" x2="42" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A78BFA" />
          <stop offset="55%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
        <linearGradient id={`${id}-accent`} x1="12" y1="16" x2="36" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
      <ellipse cx="24" cy="42" rx="15" ry="2.2" fill="#000000" fillOpacity="0.18" />
      <rect x="6" y="10" width="36" height="28" rx="7" fill={`url(#${id}-frame)`} />
      <rect x="10" y="15" width="28" height="18" rx="4" fill="#0F172A" fillOpacity="0.45" />
      <rect x="13.5" y="19" width="12" height="10" rx="2.5" fill={`url(#${id}-accent)`} />
      <rect x="28" y="20" width="7" height="2.6" rx="1.3" fill="#FFFFFF" fillOpacity="0.85" />
      <rect x="28" y="25" width="5" height="2.4" rx="1.2" fill="#FFFFFF" fillOpacity="0.55" />
      <path d="M10 11.5H38" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

