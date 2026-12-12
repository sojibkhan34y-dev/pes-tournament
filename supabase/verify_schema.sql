-- ============================================================================
-- PES tournament — Post-Migration Verification Queries (Read-Only)
-- Run in Supabase SQL Editor after executing migrations 001, 002, and 003.
-- ============================================================================

-- 1. Verify all 13 tables exist and have Row Level Security (RLS) enabled
SELECT
  t.tablename,
  t.rowsecurity AS rls_enabled
FROM pg_tables t
WHERE t.schemaname = 'public'
  AND t.tablename IN (
    'profiles',
    'user_roles',
    'tournaments',
    'tournament_registrations',
    'payment_methods',
    'payments',
    'matches',
    'tournament_brackets',
    'announcements',
    'notifications',
    'website_settings',
    'branding_settings',
    'audit_logs'
  )
ORDER BY t.tablename;

-- 2. Verify all RLS policies across public tables
SELECT
  schemaname,
  tablename,
  policyname,
  cmd AS operation
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- 3. Verify security helper & atomic RPC functions exist
SELECT
  routine_name,
  security_type
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND routine_name IN (
    'is_admin',
    'handle_new_user',
    'protect_profile_columns',
    'protect_match_player_update',
    'protect_notification_user_update',
    'submit_tournament_registration',
    'approve_payment_and_registration',
    'reject_payment_and_registration',
    'admin_review_registration',
    'admin_record_match_result'
  )
ORDER BY routine_name;

-- 4. Verify all 5 storage buckets exist with 5MB limit and image MIME restrictions
SELECT
  id,
  public,
  file_size_limit,
  allowed_mime_types
FROM storage.buckets
WHERE id IN (
  'avatars',
  'payment-screenshots',
  'match-screenshots',
  'branding',
  'tournament-posters'
)
ORDER BY id;

-- 5. Verify singleton settings & default payment methods were seeded
SELECT id, website_name, organizer_name, default_currency FROM public.website_settings;
SELECT id, hero_headline FROM public.branding_settings;
SELECT name, is_enabled, sort_order FROM public.payment_methods ORDER BY sort_order;
