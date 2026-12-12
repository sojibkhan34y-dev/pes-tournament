-- ============================================================================
-- PES tournament — Initial PostgreSQL & Supabase Schema Migration
-- Includes all core tables, indexes, constraints, RLS policies, triggers,
-- atomic admin RPCs, and storage bucket policies.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. PROFILES
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text NOT NULL UNIQUE,
  efootball_username text NOT NULL,
  efootball_user_id text NOT NULL,
  phone text,
  avatar_url text,
  is_suspended boolean NOT NULL DEFAULT false,
  points integer NOT NULL DEFAULT 0,
  wins integer NOT NULL DEFAULT 0,
  draws integer NOT NULL DEFAULT 0,
  losses integer NOT NULL DEFAULT 0,
  goals_for integer NOT NULL DEFAULT 0,
  goals_against integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_profiles_leaderboard
  ON public.profiles (points DESC, wins DESC, (goals_for - goals_against) DESC);
CREATE INDEX IF NOT EXISTS idx_profiles_efootball_id
  ON public.profiles (efootball_user_id);

-- 2. USER ROLES (Strictly isolated from user self-modification)
CREATE TABLE IF NOT EXISTS public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'player' CHECK (role IN ('player', 'moderator', 'admin')),
  assigned_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_user_roles_role ON public.user_roles (role);

-- 3. TOURNAMENTS
CREATE TABLE IF NOT EXISTS public.tournaments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text NOT NULL DEFAULT '',
  poster_url text,
  format text NOT NULL DEFAULT '1v1' CHECK (format IN ('1v1', '2v2', 'Friendly', 'Special Events', 'Custom')),
  custom_format_label text,
  game_mode text NOT NULL DEFAULT 'Dream Team',
  entry_fee numeric(10, 2) NOT NULL DEFAULT 0 CHECK (entry_fee >= 0),
  prize_pool text NOT NULL DEFAULT '0 BDT',
  max_slots integer NOT NULL DEFAULT 32 CHECK (max_slots >= 2),
  confirmed_slots integer NOT NULL DEFAULT 0 CHECK (confirmed_slots >= 0),
  registration_start timestamptz NOT NULL DEFAULT now(),
  registration_deadline timestamptz NOT NULL,
  tournament_date timestamptz NOT NULL,
  match_schedule text NOT NULL DEFAULT '',
  rules text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'Registration Open'
    CHECK (status IN ('Upcoming', 'Registration Open', 'Registration Full', 'Ongoing', 'Completed', 'Cancelled')),
  is_featured boolean NOT NULL DEFAULT false,
  is_published boolean NOT NULL DEFAULT true,
  allow_player_result_submission boolean NOT NULL DEFAULT false,
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_tournaments_status ON public.tournaments (status, is_published, tournament_date);
CREATE INDEX IF NOT EXISTS idx_tournaments_featured ON public.tournaments (is_featured) WHERE is_featured = true;

-- 4. PAYMENT METHODS
CREATE TABLE IF NOT EXISTS public.payment_methods (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  account_number text NOT NULL,
  account_name text NOT NULL DEFAULT '',
  instructions text NOT NULL DEFAULT '',
  is_enabled boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 5. TOURNAMENT REGISTRATIONS
CREATE TABLE IF NOT EXISTS public.tournament_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id uuid NOT NULL REFERENCES public.tournaments(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  team_name text,
  partner_username text,
  partner_efootball_id text,
  status text NOT NULL DEFAULT 'pending_payment'
    CHECK (status IN ('pending_payment', 'pending_verification', 'approved', 'rejected', 'cancelled')),
  rejection_reason text,
  reviewed_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tournament_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_registrations_tournament ON public.tournament_registrations (tournament_id, status);
CREATE INDEX IF NOT EXISTS idx_registrations_user ON public.tournament_registrations (user_id, created_at DESC);

-- 6. PAYMENTS (Manual Verification)
CREATE TABLE IF NOT EXISTS public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_id uuid NOT NULL UNIQUE REFERENCES public.tournament_registrations(id) ON DELETE CASCADE,
  tournament_id uuid NOT NULL REFERENCES public.tournaments(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  payment_method_id uuid REFERENCES public.payment_methods(id) ON DELETE SET NULL,
  payment_method_name text NOT NULL,
  amount numeric(10, 2) NOT NULL CHECK (amount >= 0),
  transaction_id text NOT NULL,
  sender_number text NOT NULL,
  screenshot_url text NOT NULL,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'rejected')),
  rejection_reason text,
  verified_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (payment_method_id, transaction_id)
);

CREATE INDEX IF NOT EXISTS idx_payments_status ON public.payments (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_payments_user ON public.payments (user_id, created_at DESC);

-- 7. MATCHES
CREATE TABLE IF NOT EXISTS public.matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id uuid NOT NULL REFERENCES public.tournaments(id) ON DELETE CASCADE,
  round_name text NOT NULL DEFAULT 'Round 1',
  match_number integer NOT NULL DEFAULT 1,
  player1_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  player2_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  player1_score integer,
  player2_score integer,
  winner_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  scheduled_at timestamptz,
  status text NOT NULL DEFAULT 'scheduled'
    CHECK (status IN ('scheduled', 'live', 'disputed', 'completed', 'cancelled')),
  screenshot_url text,
  submitted_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  dispute_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_matches_tournament ON public.matches (tournament_id, round_name, match_number);
CREATE INDEX IF NOT EXISTS idx_matches_status ON public.matches (status, scheduled_at);

-- 8. TOURNAMENT BRACKETS
CREATE TABLE IF NOT EXISTS public.tournament_brackets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id uuid NOT NULL REFERENCES public.tournaments(id) ON DELETE CASCADE,
  round_index integer NOT NULL,
  round_name text NOT NULL,
  slot_index integer NOT NULL,
  match_id uuid REFERENCES public.matches(id) ON DELETE SET NULL,
  next_bracket_id uuid REFERENCES public.tournament_brackets(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tournament_id, round_index, slot_index)
);

-- 9. ANNOUNCEMENTS
CREATE TABLE IF NOT EXISTS public.announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  body text NOT NULL,
  priority text NOT NULL DEFAULT 'normal' CHECK (priority IN ('normal', 'important', 'urgent')),
  is_published boolean NOT NULL DEFAULT true,
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_announcements_published ON public.announcements (is_published, created_at DESC);

-- 10. NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  message text NOT NULL,
  type text NOT NULL DEFAULT 'info' CHECK (type IN ('info', 'success', 'warning', 'error')),
  link text,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications (user_id, is_read, created_at DESC);

-- 11. WEBSITE SETTINGS (Singleton row id = 1)
CREATE TABLE IF NOT EXISTS public.website_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  website_name text NOT NULL DEFAULT 'PES tournament',
  website_description text NOT NULL DEFAULT 'Competitive eFootball Mobile & Esports Tournament Management Platform',
  organizer_name text NOT NULL DEFAULT 'PES SOJIB',
  contact_email text NOT NULL DEFAULT 'support@pestournament.com',
  support_phone text NOT NULL DEFAULT '+880 1700-000000',
  default_currency text NOT NULL DEFAULT 'BDT',
  allow_registrations boolean NOT NULL DEFAULT true,
  require_efootball_id boolean NOT NULL DEFAULT true,
  maintenance_mode boolean NOT NULL DEFAULT false,
  theme_default text NOT NULL DEFAULT 'dark' CHECK (theme_default IN ('dark', 'light', 'system')),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 12. BRANDING SETTINGS (Singleton row id = 1)
CREATE TABLE IF NOT EXISTS public.branding_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  logo_url text NOT NULL DEFAULT '/assets/aistudio/WhatsApp_Image_2026-11-09_at_7.00.47_PM_inspyrenet_bf162771.png',
  favicon_url text NOT NULL DEFAULT '/assets/aistudio/WhatsApp_Image_2026-11-09_at_7.00.47_PM_inspyrenet_bf162771.png',
  hero_banner_url text NOT NULL DEFAULT '/src/assets/images/hero_efootball_stadium_1797061389008.jpg',
  hero_headline text NOT NULL DEFAULT 'Competitive eFootball Tournaments Built for Champions',
  hero_description text NOT NULL DEFAULT 'Enter verified 1v1 and 2v2 eFootball brackets, compete against top mobile tacticians, and track every goal on the official leaderboard.',
  hero_primary_cta text NOT NULL DEFAULT 'Join Tournament',
  hero_secondary_cta text NOT NULL DEFAULT 'Explore Tournaments',
  footer_text text NOT NULL DEFAULT 'Official competitive eFootball Mobile tournament platform with verified payouts, live match reporting, and seasonal rankings.',
  copyright_text text NOT NULL DEFAULT '© 2026 PES tournament. All rights reserved.',
  social_facebook text DEFAULT '',
  social_youtube text DEFAULT '',
  social_discord text DEFAULT '',
  social_telegram text DEFAULT '',
  show_featured_section boolean NOT NULL DEFAULT true,
  show_upcoming_section boolean NOT NULL DEFAULT true,
  show_live_matches_section boolean NOT NULL DEFAULT true,
  show_recent_results_section boolean NOT NULL DEFAULT true,
  show_leaderboard_section boolean NOT NULL DEFAULT true,
  show_announcements_section boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 13. AUDIT LOGS
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON public.audit_logs (created_at DESC);

-- ============================================================================
-- HELPER FUNCTIONS & TRIGGERS
-- ============================================================================

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    JOIN public.profiles p ON p.id = ur.user_id
    WHERE ur.user_id = auth.uid()
      AND ur.role = 'admin'
      AND p.is_suspended = false
  );
$$;

-- Prevent regular users from mutating suspended flag, email, or leaderboard stats directly
CREATE OR REPLACE FUNCTION public.protect_profile_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF current_setting('role', true) = 'service_role' OR public.is_admin() OR current_setting('app.bypass_profile_guard', true) = 'true' THEN
    RETURN NEW;
  END IF;

  NEW.is_suspended := OLD.is_suspended;
  NEW.email := OLD.email;
  NEW.points := OLD.points;
  NEW.wins := OLD.wins;
  NEW.draws := OLD.draws;
  NEW.losses := OLD.losses;
  NEW.goals_for := OLD.goals_for;
  NEW.goals_against := OLD.goals_against;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile_columns ON public.profiles;
CREATE TRIGGER trg_protect_profile_columns
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profile_columns();

-- Auto-create profile and default 'player' role on auth.users signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_full_name text;
  v_efootball_username text;
  v_efootball_id text;
  v_phone text;
BEGIN
  v_full_name := COALESCE(NULLIF(trim(NEW.raw_user_meta_data->>'full_name'), ''), split_part(NEW.email, '@', 1));
  v_efootball_username := COALESCE(NULLIF(trim(NEW.raw_user_meta_data->>'efootball_username'), ''), split_part(NEW.email, '@', 1));
  v_efootball_id := COALESCE(NULLIF(trim(NEW.raw_user_meta_data->>'efootball_user_id'), ''), 'PENDING-ID');
  v_phone := NULLIF(trim(NEW.raw_user_meta_data->>'phone'), '');

  INSERT INTO public.profiles (id, full_name, email, efootball_username, efootball_user_id, phone)
  VALUES (NEW.id, v_full_name, NEW.email, v_efootball_username, v_efootball_id, v_phone)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'player')
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Attach updated_at triggers
DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'profiles', 'user_roles', 'tournaments', 'payment_methods',
    'tournament_registrations', 'payments', 'matches', 'announcements',
    'website_settings', 'branding_settings'
  ]
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', t, t);
    EXECUTE format('CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();', t, t);
  END LOOP;
END;
$$;

-- ============================================================================
-- ATOMIC SERVER-SIDE RPCs
-- ============================================================================

-- Submit registration + manual payment request atomically (or free registration if entry_fee = 0)
CREATE OR REPLACE FUNCTION public.submit_tournament_registration(
  p_tournament_id uuid,
  p_team_name text DEFAULT NULL,
  p_partner_username text DEFAULT NULL,
  p_partner_efootball_id text DEFAULT NULL,
  p_payment_method_id uuid DEFAULT NULL,
  p_transaction_id text DEFAULT NULL,
  p_sender_number text DEFAULT NULL,
  p_screenshot_url text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_tournament record;
  v_method record;
  v_reg_id uuid;
  v_is_suspended boolean;
  v_allow_reg boolean;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT is_suspended INTO v_is_suspended FROM public.profiles WHERE id = v_user_id;
  IF v_is_suspended THEN
    RAISE EXCEPTION 'Account is suspended';
  END IF;

  SELECT allow_registrations INTO v_allow_reg FROM public.website_settings WHERE id = 1;
  IF v_allow_reg IS FALSE THEN
    RAISE EXCEPTION 'Tournament registrations are currently paused by the administrator';
  END IF;

  SELECT * INTO v_tournament FROM public.tournaments WHERE id = p_tournament_id FOR UPDATE;
  IF NOT FOUND OR NOT v_tournament.is_published THEN
    RAISE EXCEPTION 'Tournament not found';
  END IF;

  IF v_tournament.status <> 'Registration Open' THEN
    RAISE EXCEPTION 'Registration is not open for this tournament';
  END IF;

  IF now() > v_tournament.registration_deadline THEN
    RAISE EXCEPTION 'Registration deadline has passed';
  END IF;

  IF v_tournament.confirmed_slots >= v_tournament.max_slots THEN
    RAISE EXCEPTION 'Tournament slots are already full';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.tournament_registrations
    WHERE tournament_id = p_tournament_id AND user_id = v_user_id AND status <> 'rejected' AND status <> 'cancelled'
  ) THEN
    RAISE EXCEPTION 'You already have an active or pending registration for this tournament';
  END IF;

  IF v_tournament.entry_fee > 0 THEN
    IF p_payment_method_id IS NULL OR NULLIF(trim(p_transaction_id), '') IS NULL OR NULLIF(trim(p_sender_number), '') IS NULL OR NULLIF(trim(p_screenshot_url), '') IS NULL THEN
      RAISE EXCEPTION 'Payment method, transaction ID, sender number, and payment screenshot are required';
    END IF;

    SELECT * INTO v_method FROM public.payment_methods WHERE id = p_payment_method_id AND is_enabled = true;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Selected payment method is not available';
    END IF;

    INSERT INTO public.tournament_registrations (
      tournament_id, user_id, team_name, partner_username, partner_efootball_id, status
    ) VALUES (
      p_tournament_id, v_user_id, NULLIF(trim(p_team_name), ''), NULLIF(trim(p_partner_username), ''), NULLIF(trim(p_partner_efootball_id), ''), 'pending_verification'
    )
    ON CONFLICT (tournament_id, user_id) DO UPDATE SET
      team_name = EXCLUDED.team_name,
      partner_username = EXCLUDED.partner_username,
      partner_efootball_id = EXCLUDED.partner_efootball_id,
      status = 'pending_verification',
      rejection_reason = NULL,
      reviewed_by = NULL,
      reviewed_at = NULL
    RETURNING id INTO v_reg_id;

    INSERT INTO public.payments (
      registration_id, tournament_id, user_id, payment_method_id, payment_method_name,
      amount, transaction_id, sender_number, screenshot_url, status
    ) VALUES (
      v_reg_id, p_tournament_id, v_user_id, v_method.id, v_method.name,
      v_tournament.entry_fee, trim(p_transaction_id), trim(p_sender_number), trim(p_screenshot_url), 'pending'
    )
    ON CONFLICT (registration_id) DO UPDATE SET
      payment_method_id = EXCLUDED.payment_method_id,
      payment_method_name = EXCLUDED.payment_method_name,
      amount = EXCLUDED.amount,
      transaction_id = EXCLUDED.transaction_id,
      sender_number = EXCLUDED.sender_number,
      screenshot_url = EXCLUDED.screenshot_url,
      status = 'pending',
      rejection_reason = NULL,
      verified_by = NULL,
      verified_at = NULL;
  ELSE
    -- Free tournament: still pending admin registration approval (confirmed slots only increment on approval)
    INSERT INTO public.tournament_registrations (
      tournament_id, user_id, team_name, partner_username, partner_efootball_id, status
    ) VALUES (
      p_tournament_id, v_user_id, NULLIF(trim(p_team_name), ''), NULLIF(trim(p_partner_username), ''), NULLIF(trim(p_partner_efootball_id), ''), 'pending_verification'
    )
    ON CONFLICT (tournament_id, user_id) DO UPDATE SET
      team_name = EXCLUDED.team_name,
      partner_username = EXCLUDED.partner_username,
      partner_efootball_id = EXCLUDED.partner_efootball_id,
      status = 'pending_verification',
      rejection_reason = NULL
    RETURNING id INTO v_reg_id;
  END IF;

  INSERT INTO public.notifications (user_id, title, message, type, link)
  VALUES (
    v_user_id,
    'Registration Submitted',
    'Your entry for ' || v_tournament.name || ' is awaiting administrator verification.',
    'info',
    '/dashboard'
  );

  RETURN v_reg_id;
END;
$$;

-- Admin: Approve payment & registration atomically
CREATE OR REPLACE FUNCTION public.approve_payment_and_registration(p_payment_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_admin_id uuid := auth.uid();
  v_payment record;
  v_tournament record;
  v_confirmed_count integer;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Administrator privileges required';
  END IF;

  SELECT * INTO v_payment FROM public.payments WHERE id = p_payment_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Payment not found';
  END IF;

  IF v_payment.status = 'approved' THEN
    RETURN;
  END IF;

  SELECT * INTO v_tournament FROM public.tournaments WHERE id = v_payment.tournament_id FOR UPDATE;
  IF v_tournament.confirmed_slots >= v_tournament.max_slots THEN
    RAISE EXCEPTION 'Tournament is already at maximum capacity';
  END IF;

  UPDATE public.payments
  SET status = 'approved',
      rejection_reason = NULL,
      verified_by = v_admin_id,
      verified_at = now()
  WHERE id = p_payment_id;

  UPDATE public.tournament_registrations
  SET status = 'approved',
      rejection_reason = NULL,
      reviewed_by = v_admin_id,
      reviewed_at = now()
  WHERE id = v_payment.registration_id;

  SELECT count(*)::integer INTO v_confirmed_count
  FROM public.tournament_registrations
  WHERE tournament_id = v_payment.tournament_id AND status = 'approved';

  UPDATE public.tournaments
  SET confirmed_slots = v_confirmed_count,
      status = CASE
        WHEN v_confirmed_count >= max_slots AND status = 'Registration Open' THEN 'Registration Full'
        ELSE status
      END
  WHERE id = v_payment.tournament_id;

  INSERT INTO public.notifications (user_id, title, message, type, link)
  VALUES (
    v_payment.user_id,
    'Payment & Slot Confirmed',
    'Your payment for ' || v_tournament.name || ' has been approved. Your tournament slot is confirmed.',
    'success',
    '/tournaments/' || v_tournament.id::text
  );

  INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, details)
  VALUES (
    v_admin_id,
    'approve_payment',
    'payment',
    p_payment_id::text,
    jsonb_build_object('tournament_id', v_payment.tournament_id, 'user_id', v_payment.user_id, 'amount', v_payment.amount)
  );
END;
$$;

-- Admin: Reject payment & registration atomically
CREATE OR REPLACE FUNCTION public.reject_payment_and_registration(p_payment_id uuid, p_reason text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_admin_id uuid := auth.uid();
  v_payment record;
  v_tournament_name text;
  v_confirmed_count integer;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Administrator privileges required';
  END IF;

  SELECT * INTO v_payment FROM public.payments WHERE id = p_payment_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Payment not found';
  END IF;

  SELECT name INTO v_tournament_name FROM public.tournaments WHERE id = v_payment.tournament_id;

  UPDATE public.payments
  SET status = 'rejected',
      rejection_reason = COALESCE(NULLIF(trim(p_reason), ''), 'Payment could not be verified'),
      verified_by = v_admin_id,
      verified_at = now()
  WHERE id = p_payment_id;

  UPDATE public.tournament_registrations
  SET status = 'rejected',
      rejection_reason = COALESCE(NULLIF(trim(p_reason), ''), 'Payment rejected by administrator'),
      reviewed_by = v_admin_id,
      reviewed_at = now()
  WHERE id = v_payment.registration_id;

  SELECT count(*)::integer INTO v_confirmed_count
  FROM public.tournament_registrations
  WHERE tournament_id = v_payment.tournament_id AND status = 'approved';

  UPDATE public.tournaments
  SET confirmed_slots = v_confirmed_count
  WHERE id = v_payment.tournament_id;

  INSERT INTO public.notifications (user_id, title, message, type, link)
  VALUES (
    v_payment.user_id,
    'Payment Rejected',
    'Your payment for ' || COALESCE(v_tournament_name, 'tournament') || ' was rejected: ' || COALESCE(NULLIF(trim(p_reason), ''), 'Verification failed'),
    'error',
    '/dashboard'
  );

  INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, details)
  VALUES (
    v_admin_id,
    'reject_payment',
    'payment',
    p_payment_id::text,
    jsonb_build_object('reason', p_reason, 'user_id', v_payment.user_id)
  );
END;
$$;

-- Admin: Approve or reject a free/direct registration and recount slots
CREATE OR REPLACE FUNCTION public.admin_review_registration(p_registration_id uuid, p_status text, p_reason text DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_admin_id uuid := auth.uid();
  v_reg record;
  v_tournament record;
  v_confirmed_count integer;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Administrator privileges required';
  END IF;

  IF p_status NOT IN ('approved', 'rejected') THEN
    RAISE EXCEPTION 'Invalid status';
  END IF;

  SELECT * INTO v_reg FROM public.tournament_registrations WHERE id = p_registration_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Registration not found';
  END IF;

  SELECT * INTO v_tournament FROM public.tournaments WHERE id = v_reg.tournament_id FOR UPDATE;

  IF p_status = 'approved' AND v_reg.status <> 'approved' AND v_tournament.confirmed_slots >= v_tournament.max_slots THEN
    RAISE EXCEPTION 'Tournament slots are full';
  END IF;

  UPDATE public.tournament_registrations
  SET status = p_status,
      rejection_reason = CASE WHEN p_status = 'rejected' THEN NULLIF(trim(p_reason), '') ELSE NULL END,
      reviewed_by = v_admin_id,
      reviewed_at = now()
  WHERE id = p_registration_id;

  SELECT count(*)::integer INTO v_confirmed_count
  FROM public.tournament_registrations
  WHERE tournament_id = v_reg.tournament_id AND status = 'approved';

  UPDATE public.tournaments
  SET confirmed_slots = v_confirmed_count,
      status = CASE
        WHEN v_confirmed_count >= max_slots AND status = 'Registration Open' THEN 'Registration Full'
        ELSE status
      END
  WHERE id = v_reg.tournament_id;

  INSERT INTO public.notifications (user_id, title, message, type, link)
  VALUES (
    v_reg.user_id,
    CASE WHEN p_status = 'approved' THEN 'Registration Approved' ELSE 'Registration Rejected' END,
    CASE WHEN p_status = 'approved'
      THEN 'You are confirmed for ' || v_tournament.name || '.'
      ELSE 'Your registration for ' || v_tournament.name || ' was rejected: ' || COALESCE(NULLIF(trim(p_reason), ''), 'Not eligible')
    END,
    CASE WHEN p_status = 'approved' THEN 'success' ELSE 'error' END,
    '/dashboard'
  );

  INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, details)
  VALUES (v_admin_id, 'review_registration', 'registration', p_registration_id::text, jsonb_build_object('status', p_status, 'reason', p_reason));
END;
$$;

-- Admin: Update match score and recalculate leaderboard stats cleanly from completed matches
CREATE OR REPLACE FUNCTION public.admin_record_match_result(
  p_match_id uuid,
  p_player1_score integer,
  p_player2_score integer,
  p_winner_id uuid,
  p_status text,
  p_dispute_notes text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_admin_id uuid := auth.uid();
  v_match record;
  v_pid uuid;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Administrator privileges required';
  END IF;

  SELECT * INTO v_match FROM public.matches WHERE id = p_match_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Match not found';
  END IF;

  UPDATE public.matches
  SET player1_score = p_player1_score,
      player2_score = p_player2_score,
      winner_id = p_winner_id,
      status = p_status,
      dispute_notes = p_dispute_notes
  WHERE id = p_match_id;

  PERFORM set_config('app.bypass_profile_guard', 'true', true);

  FOR v_pid IN SELECT unnest(ARRAY[v_match.player1_id, v_match.player2_id])
  LOOP
    IF v_pid IS NOT NULL THEN
      UPDATE public.profiles p
      SET
        wins = COALESCE((
          SELECT count(*)::integer FROM public.matches m
          WHERE m.status = 'completed' AND m.winner_id = p.id
        ), 0),
        draws = COALESCE((
          SELECT count(*)::integer FROM public.matches m
          WHERE m.status = 'completed'
            AND m.winner_id IS NULL
            AND (m.player1_id = p.id OR m.player2_id = p.id)
            AND m.player1_score = m.player2_score
        ), 0),
        losses = COALESCE((
          SELECT count(*)::integer FROM public.matches m
          WHERE m.status = 'completed'
            AND (m.player1_id = p.id OR m.player2_id = p.id)
            AND m.winner_id IS NOT NULL
            AND m.winner_id <> p.id
        ), 0),
        goals_for = COALESCE((
          SELECT sum(CASE WHEN m.player1_id = p.id THEN COALESCE(m.player1_score, 0) WHEN m.player2_id = p.id THEN COALESCE(m.player2_score, 0) ELSE 0 END)::integer
          FROM public.matches m
          WHERE m.status = 'completed' AND (m.player1_id = p.id OR m.player2_id = p.id)
        ), 0),
        goals_against = COALESCE((
          SELECT sum(CASE WHEN m.player1_id = p.id THEN COALESCE(m.player2_score, 0) WHEN m.player2_id = p.id THEN COALESCE(m.player1_score, 0) ELSE 0 END)::integer
          FROM public.matches m
          WHERE m.status = 'completed' AND (m.player1_id = p.id OR m.player2_id = p.id)
        ), 0)
      WHERE p.id = v_pid;

      UPDATE public.profiles
      SET points = (wins * 3) + draws
      WHERE id = v_pid;
    END IF;
  END LOOP;

  INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, details)
  VALUES (
    v_admin_id,
    'record_match_result',
    'match',
    p_match_id::text,
    jsonb_build_object('p1_score', p_player1_score, 'p2_score', p_player2_score, 'winner_id', p_winner_id, 'status', p_status)
  );
END;
$$;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tournaments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tournament_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tournament_brackets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.branding_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Profiles: public leaderboard & player display; users update own allowed columns; admins update any
DROP POLICY IF EXISTS "Profiles are publicly viewable" ON public.profiles;
CREATE POLICY "Profiles are publicly viewable" ON public.profiles FOR SELECT USING (true);
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id OR public.is_admin());

-- User roles: user can see own role, admins can manage all roles (users can NEVER insert/update their own role)
DROP POLICY IF EXISTS "Users read own role or admin reads all" ON public.user_roles;
CREATE POLICY "Users read own role or admin reads all" ON public.user_roles FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
DROP POLICY IF EXISTS "Only admins manage roles" ON public.user_roles;
CREATE POLICY "Only admins manage roles" ON public.user_roles FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Tournaments: published viewable by all, all viewable/manageable by admin
DROP POLICY IF EXISTS "Published tournaments viewable by all" ON public.tournaments;
CREATE POLICY "Published tournaments viewable by all" ON public.tournaments FOR SELECT USING (is_published = true OR public.is_admin());
DROP POLICY IF EXISTS "Admins manage tournaments" ON public.tournaments;
CREATE POLICY "Admins manage tournaments" ON public.tournaments FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Payment methods: enabled viewable by authenticated users (or public), all managed by admin
DROP POLICY IF EXISTS "Enabled payment methods viewable" ON public.payment_methods;
CREATE POLICY "Enabled payment methods viewable" ON public.payment_methods FOR SELECT USING (is_enabled = true OR public.is_admin());
DROP POLICY IF EXISTS "Admins manage payment methods" ON public.payment_methods;
CREATE POLICY "Admins manage payment methods" ON public.payment_methods FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Tournament registrations: user sees own, public sees confirmed participant counts via approved rows, admins see/manage all
DROP POLICY IF EXISTS "View own or approved registrations or admin" ON public.tournament_registrations;
CREATE POLICY "View own or approved registrations or admin" ON public.tournament_registrations
  FOR SELECT USING (auth.uid() = user_id OR status = 'approved' OR public.is_admin());
DROP POLICY IF EXISTS "Admins update registrations" ON public.tournament_registrations;
CREATE POLICY "Admins update registrations" ON public.tournament_registrations
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "Admins delete registrations" ON public.tournament_registrations;
CREATE POLICY "Admins delete registrations" ON public.tournament_registrations
  FOR DELETE USING (public.is_admin());

-- Payments: user sees own, admin sees/updates all (creation via submit_tournament_registration RPC)
DROP POLICY IF EXISTS "Users view own payments or admin views all" ON public.payments;
CREATE POLICY "Users view own payments or admin views all" ON public.payments
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
DROP POLICY IF EXISTS "Admins manage payments" ON public.payments;
CREATE POLICY "Admins manage payments" ON public.payments
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Matches & Brackets: viewable by all, managed by admin; players can submit screenshot if tournament allows
DROP POLICY IF EXISTS "Matches viewable by all" ON public.matches;
CREATE POLICY "Matches viewable by all" ON public.matches FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admins manage matches" ON public.matches;
CREATE POLICY "Admins manage matches" ON public.matches FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "Players submit match result when enabled" ON public.matches;
CREATE POLICY "Players submit match result when enabled" ON public.matches
  FOR UPDATE USING (
    (auth.uid() = player1_id OR auth.uid() = player2_id)
    AND status IN ('scheduled', 'live')
    AND EXISTS (SELECT 1 FROM public.tournaments t WHERE t.id = tournament_id AND t.allow_player_result_submission = true)
  )
  WITH CHECK (
    (auth.uid() = player1_id OR auth.uid() = player2_id)
    AND status IN ('scheduled', 'live', 'disputed')
  );

DROP POLICY IF EXISTS "Brackets viewable by all" ON public.tournament_brackets;
CREATE POLICY "Brackets viewable by all" ON public.tournament_brackets FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admins manage brackets" ON public.tournament_brackets;
CREATE POLICY "Admins manage brackets" ON public.tournament_brackets FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Announcements
DROP POLICY IF EXISTS "Published announcements viewable" ON public.announcements;
CREATE POLICY "Published announcements viewable" ON public.announcements FOR SELECT USING (is_published = true OR public.is_admin());
DROP POLICY IF EXISTS "Admins manage announcements" ON public.announcements;
CREATE POLICY "Admins manage announcements" ON public.announcements FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Notifications
DROP POLICY IF EXISTS "Users view own notifications" ON public.notifications;
CREATE POLICY "Users view own notifications" ON public.notifications FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
DROP POLICY IF EXISTS "Users mark own notifications read" ON public.notifications;
CREATE POLICY "Users mark own notifications read" ON public.notifications FOR UPDATE USING (auth.uid() = user_id OR public.is_admin());
DROP POLICY IF EXISTS "Admins manage notifications" ON public.notifications;
CREATE POLICY "Admins manage notifications" ON public.notifications FOR INSERT WITH CHECK (public.is_admin());

-- Website & Branding settings
DROP POLICY IF EXISTS "Settings readable by all" ON public.website_settings;
CREATE POLICY "Settings readable by all" ON public.website_settings FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admins update website settings" ON public.website_settings;
CREATE POLICY "Admins update website settings" ON public.website_settings FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Branding readable by all" ON public.branding_settings;
CREATE POLICY "Branding readable by all" ON public.branding_settings FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admins update branding settings" ON public.branding_settings;
CREATE POLICY "Admins update branding settings" ON public.branding_settings FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Audit Logs: admins only
DROP POLICY IF EXISTS "Admins read audit logs" ON public.audit_logs;
CREATE POLICY "Admins read audit logs" ON public.audit_logs FOR SELECT USING (public.is_admin());
DROP POLICY IF EXISTS "Admins insert audit logs" ON public.audit_logs;
CREATE POLICY "Admins insert audit logs" ON public.audit_logs FOR INSERT WITH CHECK (public.is_admin());

-- ============================================================================
-- STORAGE BUCKETS & ACCESS POLICIES (Max 5MB, PNG/JPEG/WEBP only)
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('avatars', 'avatars', true, 5242880, ARRAY['image/png', 'image/jpeg', 'image/webp']),
  ('payment-screenshots', 'payment-screenshots', true, 5242880, ARRAY['image/png', 'image/jpeg', 'image/webp']),
  ('match-screenshots', 'match-screenshots', true, 5242880, ARRAY['image/png', 'image/jpeg', 'image/webp']),
  ('branding', 'branding', true, 5242880, ARRAY['image/png', 'image/jpeg', 'image/webp']),
  ('tournament-posters', 'tournament-posters', true, 5242880, ARRAY['image/png', 'image/jpeg', 'image/webp'])
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read storage images" ON storage.objects;
CREATE POLICY "Public read storage images" ON storage.objects
  FOR SELECT USING (bucket_id IN ('avatars', 'match-screenshots', 'branding', 'tournament-posters'));

DROP POLICY IF EXISTS "Owner or admin reads payment screenshots" ON storage.objects;
CREATE POLICY "Owner or admin reads payment screenshots" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'payment-screenshots'
    AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_admin())
  );

DROP POLICY IF EXISTS "Authenticated users upload own avatars and screenshots" ON storage.objects;
CREATE POLICY "Authenticated users upload own avatars and screenshots" ON storage.objects
  FOR INSERT WITH CHECK (
    auth.role() = 'authenticated'
    AND bucket_id IN ('avatars', 'payment-screenshots', 'match-screenshots')
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Users update or delete own uploads" ON storage.objects;
CREATE POLICY "Users update or delete own uploads" ON storage.objects
  FOR DELETE USING (
    auth.role() = 'authenticated'
    AND bucket_id IN ('avatars', 'payment-screenshots', 'match-screenshots')
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Admins manage branding and posters" ON storage.objects;
CREATE POLICY "Admins manage branding and posters" ON storage.objects
  FOR ALL USING (
    public.is_admin()
    AND bucket_id IN ('branding', 'tournament-posters', 'avatars', 'payment-screenshots', 'match-screenshots')
  )
  WITH CHECK (
    public.is_admin()
    AND bucket_id IN ('branding', 'tournament-posters', 'avatars', 'payment-screenshots', 'match-screenshots')
  );
