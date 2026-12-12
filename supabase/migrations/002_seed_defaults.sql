-- ============================================================================
-- PES tournament — Default Settings & Payment Methods Seed
-- Safe to re-run (idempotent).
-- ============================================================================

INSERT INTO public.website_settings (
  id,
  website_name,
  website_description,
  organizer_name,
  contact_email,
  support_phone,
  default_currency,
  allow_registrations,
  require_efootball_id,
  maintenance_mode,
  theme_default
) VALUES (
  1,
  'PES tournament',
  'Competitive eFootball Mobile & Esports Tournament Management Platform',
  'PES SOJIB',
  'support@pestournament.com',
  '+880 1700-000000',
  'BDT',
  true,
  true,
  false,
  'dark'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.branding_settings (
  id,
  logo_url,
  favicon_url,
  hero_banner_url,
  hero_headline,
  hero_description,
  hero_primary_cta,
  hero_secondary_cta,
  footer_text,
  copyright_text
) VALUES (
  1,
  '/assets/aistudio/WhatsApp_Image_2026-11-09_at_7.00.47_PM_inspyrenet_bf162771.png',
  '/assets/aistudio/WhatsApp_Image_2026-11-09_at_7.00.47_PM_inspyrenet_bf162771.png',
  '/src/assets/images/hero_efootball_stadium_1797061389008.jpg',
  'Competitive eFootball Tournaments Built for Champions',
  'Enter verified 1v1 and 2v2 eFootball brackets, compete against top mobile tacticians, and track every goal on the official leaderboard.',
  'Join Tournament',
  'Explore Tournaments',
  'Official competitive eFootball Mobile tournament platform with verified payouts, live match reporting, and seasonal rankings.',
  '© 2026 PES tournament. All rights reserved.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.payment_methods (name, account_number, account_name, instructions, is_enabled, sort_order)
VALUES
  ('bKash', '01700-000000', 'PES tournament Official', 'Send Money (Personal) to the bKash number above, include your eFootball Username in reference, and upload the transaction screenshot.', true, 1),
  ('Nagad', '01800-000000', 'PES tournament Official', 'Use Send Money (Personal) via Nagad, copy your Transaction ID accurately, and upload a clear payment screenshot.', true, 2),
  ('Rocket', '01900-000000', 'PES tournament Official', 'Send Money via Rocket to the listed number and provide the sender number + Transaction ID.', true, 3),
  ('Bank Transfer', 'Configure Account in Admin Panel', 'PES tournament Treasury', 'Transfer the exact entry fee via BEFTN/NPSB and upload the bank transfer receipt screenshot.', false, 4)
ON CONFLICT (name) DO NOTHING;
