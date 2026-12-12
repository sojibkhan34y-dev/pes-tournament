export type UserRole = 'player' | 'moderator' | 'admin';

export type TournamentFormat = '1v1' | '2v2' | 'Friendly' | 'Special Events' | 'Custom';

export type TournamentStatus =
  | 'Upcoming'
  | 'Registration Open'
  | 'Registration Full'
  | 'Ongoing'
  | 'Completed'
  | 'Cancelled';

export type RegistrationStatus =
  | 'pending_payment'
  | 'pending_verification'
  | 'approved'
  | 'rejected'
  | 'cancelled';

export type PaymentStatus = 'pending' | 'approved' | 'rejected';

export type MatchStatus = 'scheduled' | 'live' | 'disputed' | 'completed' | 'cancelled';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  efootball_username: string;
  efootball_user_id: string;
  phone: string | null;
  avatar_url: string | null;
  is_suspended: boolean;
  points: number;
  wins: number;
  draws: number;
  losses: number;
  goals_for: number;
  goals_against: number;
  created_at: string;
  updated_at: string;
}

export interface UserRoleRow {
  id: string;
  user_id: string;
  role: UserRole;
  assigned_by: string | null;
  created_at: string;
}

export interface Tournament {
  id: string;
  name: string;
  slug: string;
  description: string;
  poster_url: string | null;
  format: TournamentFormat;
  custom_format_label: string | null;
  game_mode: string;
  entry_fee: number;
  prize_pool: string;
  max_slots: number;
  confirmed_slots: number;
  registration_start: string;
  registration_deadline: string;
  tournament_date: string;
  match_schedule: string;
  rules: string;
  status: TournamentStatus;
  is_featured: boolean;
  is_published: boolean;
  allow_player_result_submission: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface PaymentMethod {
  id: string;
  name: string;
  account_number: string;
  account_name: string;
  instructions: string;
  is_enabled: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface TournamentRegistration {
  id: string;
  tournament_id: string;
  user_id: string;
  team_name: string | null;
  partner_username: string | null;
  partner_efootball_id: string | null;
  status: RegistrationStatus;
  rejection_reason: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
  tournament?: Tournament;
  profile?: Profile;
}

export interface Payment {
  id: string;
  registration_id: string;
  tournament_id: string;
  user_id: string;
  payment_method_id: string | null;
  payment_method_name: string;
  amount: number;
  transaction_id: string;
  sender_number: string;
  screenshot_url: string;
  status: PaymentStatus;
  rejection_reason: string | null;
  verified_by: string | null;
  verified_at: string | null;
  created_at: string;
  updated_at: string;
  tournament?: Tournament;
  profile?: Profile;
}

export interface Match {
  id: string;
  tournament_id: string;
  round_name: string;
  match_number: number;
  player1_id: string | null;
  player2_id: string | null;
  player1_score: number | null;
  player2_score: number | null;
  winner_id: string | null;
  scheduled_at: string | null;
  status: MatchStatus;
  screenshot_url: string | null;
  submitted_by: string | null;
  dispute_notes: string | null;
  created_at: string;
  updated_at: string;
  tournament?: Tournament;
  player1?: Profile | null;
  player2?: Profile | null;
  winner?: Profile | null;
}

export interface TournamentBracket {
  id: string;
  tournament_id: string;
  round_index: number;
  round_name: string;
  slot_index: number;
  match_id: string | null;
  next_bracket_id: string | null;
  created_at: string;
  match?: Match | null;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  priority: 'normal' | 'important' | 'urgent';
  is_published: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface NotificationItem {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  link: string | null;
  is_read: boolean;
  created_at: string;
}

export interface WebsiteSettings {
  id: number;
  website_name: string;
  website_description: string;
  organizer_name: string;
  contact_email: string;
  support_phone: string;
  default_currency: string;
  allow_registrations: boolean;
  require_efootball_id: boolean;
  maintenance_mode: boolean;
  theme_default: 'dark' | 'light' | 'system';
  updated_at: string;
}

export interface BrandingSettings {
  id: number;
  logo_url: string;
  favicon_url: string;
  hero_banner_url: string;
  hero_headline: string;
  hero_description: string;
  hero_primary_cta: string;
  hero_secondary_cta: string;
  footer_text: string;
  copyright_text: string;
  social_facebook: string;
  social_youtube: string;
  social_discord: string;
  social_telegram: string;
  show_featured_section: boolean;
  show_upcoming_section: boolean;
  show_live_matches_section: boolean;
  show_recent_results_section: boolean;
  show_leaderboard_section: boolean;
  show_announcements_section: boolean;
  updated_at: string;
}

export interface AuditLog {
  id: string;
  actor_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  details: Record<string, unknown>;
  created_at: string;
  actor?: Profile | null;
}

export type AdPlacement =
  | 'homepage_top_banner'
  | 'homepage_content'
  | 'below_navigation'
  | 'between_tournaments'
  | 'tournament_details'
  | 'sidebar'
  | 'dashboard'
  | 'footer'
  | 'responsive_mobile'
  | 'responsive_desktop';

export type AdDeviceTarget = 'mobile' | 'desktop' | 'both';

export interface Advertisement {
  id: string;
  name: string;
  provider_name: string;
  ad_code: string;
  placement: AdPlacement;
  device_target: AdDeviceTarget;
  is_active: boolean;
  start_date: string | null;
  end_date: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

