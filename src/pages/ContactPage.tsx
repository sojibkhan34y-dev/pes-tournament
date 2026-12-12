import { Mail3D, Megaphone3D, Phone3D } from '@/src/components/Icons3D';
import { useSite } from '@/src/contexts/SiteContext';
import { sanitizeExternalUrl } from '@/src/lib/supabase';

export function ContactPage() {
  const { website, branding } = useSite();

  const socials = [
    { name: 'Facebook', url: sanitizeExternalUrl(branding.social_facebook) },
    { name: 'YouTube', url: sanitizeExternalUrl(branding.social_youtube) },
    { name: 'Discord', url: sanitizeExternalUrl(branding.social_discord) },
    { name: 'Telegram', url: sanitizeExternalUrl(branding.social_telegram) },
  ].filter((s) => Boolean(s.url));

  return (
    <div className="mx-auto max-w-4xl px-3 py-8 sm:px-6 sm:py-12 lg:px-8 space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-950 dark:text-white">
          Contact & Support
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
          Reach out to {website.organizer_name || website.website_name} tournament officials for
          payment verification help, match disputes, or partnership inquiries.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="liquid-glass rounded-3xl p-6 space-y-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl liquid-glass-subtle">
            <Mail3D className="h-6 w-6" />
          </div>
          <h2 className="text-base font-display font-bold text-slate-950 dark:text-white">
            Support Email
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            For account issues, payout questions, and organizer inquiries.
          </p>
          {website.contact_email ? (
            <a
              href={`mailto:${website.contact_email}`}
              className="inline-block pt-1 text-sm font-semibold text-[#8B5CF6] hover:underline break-all"
            >
              {website.contact_email}
            </a>
          ) : (
            <p className="pt-1 text-xs text-slate-500 dark:text-slate-400">
              Configured by the administrator in Website Settings.
            </p>
          )}
        </div>

        <div className="liquid-glass rounded-3xl p-6 space-y-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl liquid-glass-subtle">
            <Phone3D className="h-6 w-6" />
          </div>
          <h2 className="text-base font-display font-bold text-slate-950 dark:text-white">
            Support Hotline
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Available during active tournament matchdays.
          </p>
          {website.support_phone ? (
            <p className="pt-1 font-mono text-sm font-semibold text-slate-900 dark:text-white">
              {website.support_phone}
            </p>
          ) : (
            <p className="pt-1 text-xs text-slate-500 dark:text-slate-400">
              Configured by the administrator in Website Settings.
            </p>
          )}
        </div>
      </div>

      <div className="liquid-glass rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Megaphone3D className="h-6 w-6" />
          <h2 className="text-base font-display font-bold text-slate-950 dark:text-white">
            Official Community Channels
          </h2>
        </div>

        {socials.length > 0 ? (
          <div className="flex flex-wrap gap-3">
            {socials.map((s) => (
              <a
                key={s.name}
                href={s.url!}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center rounded-2xl liquid-btn-glass px-4 py-2 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:text-[#8B5CF6]"
              >
                {s.name}
              </a>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Social community links can be configured by the administrator in Admin Panel → Branding.
          </p>
        )}
      </div>
    </div>
  );
}
