import { Link } from 'react-router-dom';
import { BrandLogo } from '@/src/components/BrandLogo';
import { Mail3D, Phone3D } from '@/src/components/Icons3D';
import { useSite } from '@/src/contexts/SiteContext';
import { sanitizeExternalUrl } from '@/src/lib/supabase';

export function Footer() {
  const { website, branding } = useSite();

  const socials = [
    { label: 'Facebook', url: sanitizeExternalUrl(branding.social_facebook) },
    { label: 'YouTube', url: sanitizeExternalUrl(branding.social_youtube) },
    { label: 'Discord', url: sanitizeExternalUrl(branding.social_discord) },
    { label: 'Telegram', url: sanitizeExternalUrl(branding.social_telegram) },
  ].filter((s) => Boolean(s.url));

  return (
    <footer className="mt-8 sm:mt-14 px-3 pb-4 sm:px-4 sm:pb-6">
      <div className="mx-auto w-full max-w-7xl liquid-glass rounded-3xl px-4 py-8 sm:px-8 sm:py-12 text-slate-600 dark:text-slate-400">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-2 space-y-4">
            <Link to="/" className="inline-flex items-center">
              <BrandLogo sizeClass="h-10 w-auto" />
            </Link>
            <p className="max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {branding.footer_text}
            </p>
            {website.organizer_name && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Organized by{' '}
                <span className="font-semibold text-slate-900 dark:text-white">
                  {website.organizer_name}
                </span>
              </p>
            )}
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-display font-bold text-slate-900 dark:text-white">
              Platform
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/tournaments" className="hover:text-[#8B5CF6] transition-colors">
                  Tournaments
                </Link>
              </li>
              <li>
                <Link to="/matches" className="hover:text-[#8B5CF6] transition-colors">
                  Live & Recent Matches
                </Link>
              </li>
              <li>
                <Link to="/leaderboard" className="hover:text-[#8B5CF6] transition-colors">
                  Global Leaderboard
                </Link>
              </li>
              <li>
                <Link to="/rules" className="hover:text-[#8B5CF6] transition-colors">
                  Rules & Policies
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-display font-bold text-slate-900 dark:text-white">
              Contact & Community
            </h3>
            <div className="space-y-2.5 text-sm">
              {website.contact_email ? (
                <a
                  href={`mailto:${website.contact_email}`}
                  className="flex items-center gap-2.5 hover:text-[#8B5CF6] transition-colors break-all"
                >
                  <Mail3D className="h-5 w-5" />
                  <span>{website.contact_email}</span>
                </a>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Official support email configured in Admin Settings.
                </p>
              )}
              {website.support_phone && (
                <p className="flex items-center gap-2.5">
                  <Phone3D className="h-5 w-5" />
                  <span className="font-mono text-xs text-slate-800 dark:text-slate-200">
                    {website.support_phone}
                  </span>
                </p>
              )}
            </div>

            {socials.length > 0 && (
              <div className="pt-2 flex flex-wrap gap-2 text-xs font-medium">
                {socials.map((item) => (
                  <a
                    key={item.label}
                    href={item.url!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="liquid-btn-glass rounded-xl px-3 py-1.5 text-slate-700 dark:text-slate-200 hover:text-[#8B5CF6]"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-200/70 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>{branding.copyright_text}</p>
          <div className="flex items-center gap-5">
            <Link to="/rules" className="hover:text-slate-900 dark:hover:text-white transition-colors">
              Fair Play Policy
            </Link>
            <Link to="/contact" className="hover:text-slate-900 dark:hover:text-white transition-colors">
              Support
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
