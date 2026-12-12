-- ============================================================================
-- PES tournament — Security Hardening & Additional Performance Indexes
-- Safe, idempotent, non-destructive migration (run after 001 & 002).
-- ============================================================================

-- Additional foreign-key & query performance indexes
CREATE INDEX IF NOT EXISTS idx_payments_tournament ON public.payments (tournament_id, status);
CREATE INDEX IF NOT EXISTS idx_payments_txid ON public.payments (transaction_id);
CREATE INDEX IF NOT EXISTS idx_matches_players ON public.matches (player1_id, player2_id);
CREATE INDEX IF NOT EXISTS idx_matches_winner ON public.matches (winner_id) WHERE winner_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_brackets_tournament_round ON public.tournament_brackets (tournament_id, round_index, slot_index);
CREATE INDEX IF NOT EXISTS idx_brackets_match ON public.tournament_brackets (match_id) WHERE match_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON public.audit_logs (actor_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON public.audit_logs (entity_type, entity_id);

-- Ensure a player cannot assign the same player to both slots in a match
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_matches_distinct_players'
  ) THEN
    ALTER TABLE public.matches
      ADD CONSTRAINT chk_matches_distinct_players
      CHECK (player1_id IS NULL OR player2_id IS NULL OR player1_id <> player2_id);
  END IF;
END;
$$;

-- Protect match columns when non-admin participants upload a match screenshot
CREATE OR REPLACE FUNCTION public.protect_match_player_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF current_setting('role', true) = 'service_role' OR public.is_admin() THEN
    RETURN NEW;
  END IF;

  -- Players may only attach screenshot_url and submitted_by (always set to auth.uid())
  NEW.tournament_id := OLD.tournament_id;
  NEW.round_name := OLD.round_name;
  NEW.match_number := OLD.match_number;
  NEW.player1_id := OLD.player1_id;
  NEW.player2_id := OLD.player2_id;
  NEW.player1_score := OLD.player1_score;
  NEW.player2_score := OLD.player2_score;
  NEW.winner_id := OLD.winner_id;
  NEW.scheduled_at := OLD.scheduled_at;
  NEW.status := OLD.status;
  NEW.dispute_notes := OLD.dispute_notes;
  NEW.submitted_by := auth.uid();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_match_player_update ON public.matches;
CREATE TRIGGER trg_protect_match_player_update
  BEFORE UPDATE ON public.matches
  FOR EACH ROW EXECUTE FUNCTION public.protect_match_player_update();

-- Prevent non-admin users from altering notification content other than marking is_read
CREATE OR REPLACE FUNCTION public.protect_notification_user_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF current_setting('role', true) = 'service_role' OR public.is_admin() THEN
    RETURN NEW;
  END IF;

  NEW.user_id := OLD.user_id;
  NEW.title := OLD.title;
  NEW.message := OLD.message;
  NEW.type := OLD.type;
  NEW.link := OLD.link;
  NEW.created_at := OLD.created_at;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_notification_user_update ON public.notifications;
CREATE TRIGGER trg_protect_notification_user_update
  BEFORE UPDATE ON public.notifications
  FOR EACH ROW EXECUTE FUNCTION public.protect_notification_user_update();
