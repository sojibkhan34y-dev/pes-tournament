-- ============================================================================
-- PES tournament — Admin-Only Ad Manager Schema & RLS Policies
-- Additive, idempotent migration. Does not alter existing tables or data.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.advertisements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 1 AND 120),
  provider_name text NOT NULL DEFAULT '' CHECK (char_length(provider_name) <= 120),
  ad_code text NOT NULL CHECK (char_length(trim(ad_code)) BETWEEN 1 AND 50000),
  placement text NOT NULL CHECK (
    placement IN (
      'homepage_top_banner',
      'homepage_content',
      'below_navigation',
      'between_tournaments',
      'tournament_details',
      'sidebar',
      'dashboard',
      'footer',
      'responsive_mobile',
      'responsive_desktop'
    )
  ),
  device_target text NOT NULL DEFAULT 'both' CHECK (
    device_target IN ('mobile', 'desktop', 'both')
  ),
  is_active boolean NOT NULL DEFAULT true,
  start_date timestamptz,
  end_date timestamptz,
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_advertisements_date_range CHECK (
    start_date IS NULL OR end_date IS NULL OR end_date >= start_date
  )
);

CREATE INDEX IF NOT EXISTS idx_advertisements_active_placement
  ON public.advertisements (is_active, placement, created_at DESC);

DROP TRIGGER IF EXISTS trg_advertisements_updated_at ON public.advertisements;
CREATE TRIGGER trg_advertisements_updated_at
  BEFORE UPDATE ON public.advertisements
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.advertisements ENABLE ROW LEVEL SECURITY;

-- Public & authenticated players can ONLY read active advertisements within schedule.
-- Inactive, paused, future, or expired ads are hidden server-side by RLS.
DROP POLICY IF EXISTS "Public read active advertisements" ON public.advertisements;
CREATE POLICY "Public read active advertisements"
  ON public.advertisements
  FOR SELECT
  USING (
    is_active = true
    AND (start_date IS NULL OR start_date <= now())
    AND (end_date IS NULL OR end_date >= now())
  );

-- Only authorized active administrators (checked via public.is_admin()) can view all ads,
-- create campaigns, edit ad codes, pause/resume, or delete advertisements.
DROP POLICY IF EXISTS "Admins manage advertisements" ON public.advertisements;
CREATE POLICY "Admins manage advertisements"
  ON public.advertisements
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
