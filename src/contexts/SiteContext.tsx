import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  OFFICIAL_LOGO_PATH,
  isSupabaseConfigured,
  sanitizeExternalUrl,
  supabase,
} from '@/src/lib/supabase';
import type { BrandingSettings, WebsiteSettings } from '@/src/types/database';

const DEFAULT_WEBSITE_SETTINGS: WebsiteSettings = {
  id: 1,
  website_name: 'PES tournament',
  website_description: 'Competitive eFootball Mobile & Esports Tournament Management Platform',
  organizer_name: 'PES SOJIB',
  contact_email: '',
  support_phone: '',
  default_currency: 'BDT',
  allow_registrations: true,
  require_efootball_id: true,
  maintenance_mode: false,
  theme_default: 'dark',
  updated_at: new Date().toISOString(),
};

const DEFAULT_BRANDING_SETTINGS: BrandingSettings = {
  id: 1,
  logo_url: OFFICIAL_LOGO_PATH,
  favicon_url: OFFICIAL_LOGO_PATH,
  hero_banner_url: '',
  hero_headline: 'Competitive eFootball Tournaments Built for Champions',
  hero_description:
    'Enter verified 1v1 and 2v2 eFootball brackets, compete against top mobile tacticians, and track every goal on the official leaderboard.',
  hero_primary_cta: 'Join Tournament',
  hero_secondary_cta: 'Explore Tournaments',
  footer_text:
    'Official competitive eFootball Mobile tournament platform with verified payouts, live match reporting, and seasonal rankings.',
  copyright_text: '© 2026 PES tournament. All rights reserved.',
  social_facebook: '',
  social_youtube: '',
  social_discord: '',
  social_telegram: '',
  show_featured_section: true,
  show_upcoming_section: true,
  show_live_matches_section: true,
  show_recent_results_section: true,
  show_leaderboard_section: true,
  show_announcements_section: true,
  updated_at: new Date().toISOString(),
};

interface SiteContextValue {
  website: WebsiteSettings;
  branding: BrandingSettings;
  loading: boolean;
  refreshSiteSettings: () => Promise<void>;
}

const SiteContext = createContext<SiteContextValue | undefined>(undefined);

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [website, setWebsite] = useState<WebsiteSettings>(DEFAULT_WEBSITE_SETTINGS);
  const [branding, setBranding] = useState<BrandingSettings>(DEFAULT_BRANDING_SETTINGS);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);

  const fetchSettings = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    try {
      const [{ data: webData }, { data: brandData }] = await Promise.all([
        supabase.from('website_settings').select('*').eq('id', 1).maybeSingle(),
        supabase.from('branding_settings').select('*').eq('id', 1).maybeSingle(),
      ]);

      if (webData) {
        setWebsite(webData as WebsiteSettings);
      }
      if (brandData) {
        setBranding(brandData as BrandingSettings);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  useEffect(() => {
    document.title = `${website.website_name || 'PES tournament'} — Competitive eFootball Esports`;
    const faviconEl = document.getElementById('dynamic-favicon') as HTMLLinkElement | null;
    const safeFavicon = sanitizeExternalUrl(branding.favicon_url) || OFFICIAL_LOGO_PATH;
    if (faviconEl) {
      faviconEl.href = safeFavicon;
    }
  }, [website.website_name, branding.favicon_url]);

  return (
    <SiteContext.Provider
      value={{
        website,
        branding,
        loading,
        refreshSiteSettings: fetchSettings,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    throw new Error('useSite must be used within SiteProvider');
  }
  return ctx;
}
