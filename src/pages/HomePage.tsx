import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { isRealAssetUrl, isSupabaseConfigured, supabase } from '@/src/lib/supabase';
import { useSite } from '@/src/contexts/SiteContext';
import { BrandLogo } from '@/src/components/BrandLogo';
import { AdSlot } from '@/src/components/AdSlot';
import { SupabaseNotice } from '@/src/components/SupabaseNotice';
import { TournamentCard, getStatusLabelStyle } from '@/src/components/TournamentCard';
import {
  Calendar3D,
  Chart3D,
  LivePulse3D,
  MatchBall3D,
  Megaphone3D,
  Trophy3D,
  Users3D,
} from '@/src/components/Icons3D';
import type { Announcement, Match, Profile, Tournament } from '@/src/types/database';

type FormatFilter = 'All' | '1v1' | '2v2' | 'Friendly' | 'Special Events';

export function HomePage() {
  const { website, branding } = useSite();
  const [loading, setLoading] = useState(true);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [liveMatches, setLiveMatches] = useState<Match[]>([]);
  const [recentResults, setRecentResults] = useState<Match[]>([]);
  const [leaders, setLeaders] = useState<Profile[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [stats, setStats] = useState({
    tournaments: 0,
    players: 0,
    completedMatches: 0,
    openSlots: 0,
  });
  const [filter, setFilter] = useState<FormatFilter>('All');

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    let active = true;

    async function loadHomepageData() {
      setLoading(true);
      const client = supabase!;
      const [
        tournamentsRes,
        liveRes,
        recentRes,
        leadersRes,
        announcementsRes,
        playersCountRes,
        completedCountRes,
      ] = await Promise.all([
        client
          .from('tournaments')
          .select('*')
          .eq('is_published', true)
          .order('is_featured', { ascending: false })
          .order('tournament_date', { ascending: true }),
        client
          .from('matches')
          .select(
            '*, tournament:tournaments(id,name), player1:profiles!matches_player1_id_fkey(id,efootball_username,full_name), player2:profiles!matches_player2_id_fkey(id,efootball_username,full_name)'
          )
          .eq('status', 'live')
          .order('scheduled_at', { ascending: true })
          .limit(4),
        client
          .from('matches')
          .select(
            '*, tournament:tournaments(id,name), player1:profiles!matches_player1_id_fkey(id,efootball_username,full_name), player2:profiles!matches_player2_id_fkey(id,efootball_username,full_name), winner:profiles!matches_winner_id_fkey(id,efootball_username,full_name)'
          )
          .eq('status', 'completed')
          .order('updated_at', { ascending: false })
          .limit(6),
        client
          .from('profiles')
          .select('*')
          .eq('is_suspended', false)
          .order('points', { ascending: false })
          .order('wins', { ascending: false })
          .limit(5),
        client
          .from('announcements')
          .select('*')
          .eq('is_published', true)
          .order('created_at', { ascending: false })
          .limit(4),
        client.from('profiles').select('id', { count: 'exact', head: true }),
        client.from('matches').select('id', { count: 'exact', head: true }).eq('status', 'completed'),
      ]);

      if (!active) return;

      const list = (tournamentsRes.data as Tournament[]) || [];
      setTournaments(list);
      setLiveMatches((liveRes.data as Match[]) || []);
      setRecentResults((recentRes.data as Match[]) || []);
      setLeaders((leadersRes.data as Profile[]) || []);
      setAnnouncements((announcementsRes.data as Announcement[]) || []);

      const openSlots = list
        .filter((t) => t.status === 'Registration Open')
        .reduce((acc, t) => acc + Math.max(0, t.max_slots - t.confirmed_slots), 0);

      setStats({
        tournaments: list.length,
        players: playersCountRes.count ?? 0,
        completedMatches: completedCountRes.count ?? 0,
        openSlots,
      });

      setLoading(false);
    }

    loadHomepageData();
    return () => {
      active = false;
    };
  }, []);

  const heroBanner = isRealAssetUrl(branding.hero_banner_url);
  const featuredTournament =
    tournaments.find((t) => t.is_featured) ||
    tournaments.find((t) => t.status === 'Registration Open') ||
    tournaments[0] ||
    null;

  const filteredUpcoming = tournaments.filter((t) => {
    if (filter === 'All') return true;
    return t.format === filter;
  });

  const hasLiveStats =
    isSupabaseConfigured &&
    !loading &&
    (stats.tournaments > 0 || stats.players > 0 || stats.completedMatches > 0);

  const currency = website.default_currency || 'BDT';
  const featuredPoster = featuredTournament
    ? isRealAssetUrl(featuredTournament.poster_url)
    : null;

  return (
    <div className="space-y-12 sm:space-y-16 pb-12">
      <AdSlot
        placement="homepage_top_banner"
        className="mx-auto max-w-7xl px-3 pt-4 sm:px-6 lg:px-8"
      />

      {/* LIQUID GLASS HERO SECTION */}
      <section className="px-2 pt-3 sm:px-4 sm:pt-5">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] liquid-glass-elevated">
          {heroBanner && (
            <div className="absolute inset-0 z-0">
              <img
                src={heroBanner}
                alt={`${website.website_name} Stadium Banner`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover opacity-30 dark:opacity-40"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-white/85 via-white/70 to-white/30 dark:from-[#060913]/95 dark:via-[#060913]/80 dark:to-[#060913]/45" />
            </div>
          )}

          {/* Subtle internal refractive orbs */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-8 h-72 w-72 rounded-full bg-[#8B5CF6]/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-12 h-64 w-64 rounded-full bg-[#3B82F6]/18 blur-3xl"
          />

          <div className="relative z-10 px-5 py-10 sm:px-10 sm:py-16 lg:px-12 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10">
              <div className="lg:col-span-8 space-y-5 sm:space-y-6">
                <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#8B5CF6]">
                  <MatchBall3D className="h-5 w-5" />
                  <span>eFootball Mobile & Esports Competition Platform</span>
                </p>

                <h1 className="text-3xl sm:text-5xl lg:text-[3.5rem] leading-[1.08] font-display font-bold tracking-tight text-slate-950 dark:text-white [text-wrap:balance]">
                  {branding.hero_headline}
                </h1>

                <p className="text-sm sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300 max-w-2xl">
                  {branding.hero_description}
                </p>

                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
                  <Link
                    to={featuredTournament ? `/tournaments/${featuredTournament.id}` : '/tournaments'}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl liquid-btn-primary px-6 text-sm font-semibold text-white whitespace-nowrap"
                  >
                    <span>{branding.hero_primary_cta || 'Join Tournament'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/tournaments"
                    className="inline-flex min-h-[48px] items-center justify-center rounded-2xl liquid-btn-glass px-6 text-sm font-semibold text-slate-900 dark:text-white whitespace-nowrap"
                  >
                    {branding.hero_secondary_cta || 'Explore Tournaments'}
                  </Link>
                </div>
              </div>

              {/* Desktop Brand & 3D Glass Showcase (official logo preserved, zero fake data) */}
              <div className="hidden lg:flex lg:col-span-4 justify-end">
                <div className="w-full max-w-xs rounded-3xl liquid-glass p-6 space-y-5">
                  <div className="flex items-center justify-center rounded-2xl liquid-glass-subtle p-5">
                    <BrandLogo sizeClass="h-20 w-auto" showWordmark={false} />
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="flex flex-col items-center justify-center rounded-2xl liquid-glass-subtle py-3 px-2 text-center">
                      <Trophy3D className="h-7 w-7" />
                      <span className="mt-1.5 text-[11px] font-medium text-slate-700 dark:text-slate-200">
                        Brackets
                      </span>
                    </div>
                    <div className="flex flex-col items-center justify-center rounded-2xl liquid-glass-subtle py-3 px-2 text-center">
                      <MatchBall3D className="h-7 w-7" />
                      <span className="mt-1.5 text-[11px] font-medium text-slate-700 dark:text-slate-200">
                        1v1 / 2v2
                      </span>
                    </div>
                    <div className="flex flex-col items-center justify-center rounded-2xl liquid-glass-subtle py-3 px-2 text-center">
                      <Chart3D className="h-7 w-7" />
                      <span className="mt-1.5 text-[11px] font-medium text-slate-700 dark:text-slate-200">
                        Rankings
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Genuine Database Stats Strip — hidden whenever zero live records exist */}
            {hasLiveStats && (
              <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 border-t border-slate-200/70 dark:border-white/10 pt-7">
                <div className="rounded-2xl liquid-glass-subtle p-4">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Published Tournaments</p>
                  <p className="mt-1 text-2xl font-display font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                    {stats.tournaments}
                  </p>
                </div>
                <div className="rounded-2xl liquid-glass-subtle p-4">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Registered Players</p>
                  <p className="mt-1 text-2xl font-display font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                    {stats.players}
                  </p>
                </div>
                <div className="rounded-2xl liquid-glass-subtle p-4">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Matches Completed</p>
                  <p className="mt-1 text-2xl font-display font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                    {stats.completedMatches}
                  </p>
                </div>
                <div className="rounded-2xl liquid-glass-subtle p-4">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Open Tournament Slots</p>
                  <p className="mt-1 text-2xl font-display font-bold font-mono tabular-nums text-[#8B5CF6]">
                    {stats.openSlots}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 space-y-12 sm:space-y-16">
        <SupabaseNotice context="live tournaments, brackets, and player rankings" />

        {/* FEATURED TOURNAMENT */}
        {branding.show_featured_section && (
          <section aria-labelledby="featured-heading" className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl liquid-glass-subtle">
                  <Trophy3D className="h-6 w-6" />
                </div>
                <div>
                  <h2
                    id="featured-heading"
                    className="text-2xl sm:text-3xl font-display font-bold text-slate-950 dark:text-white"
                  >
                    Featured Tournament
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                    Headline eFootball competition with verified brackets and prize pool.
                  </p>
                </div>
              </div>
              <Link
                to="/tournaments"
                className="text-sm font-semibold text-[#8B5CF6] hover:text-[#7C3AED] whitespace-nowrap"
              >
                All tournaments →
              </Link>
            </div>

            {loading ? (
              <div className="h-72 animate-pulse rounded-3xl liquid-glass" />
            ) : featuredTournament ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-3xl liquid-glass-elevated">
                <div className="lg:col-span-5 relative min-h-[220px] sm:min-h-[260px] bg-gradient-to-br from-slate-900 via-[#121D3A] to-[#231642] flex items-center justify-center overflow-hidden">
                  {featuredPoster ? (
                    <img
                      src={featuredPoster}
                      alt={featuredTournament.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="relative flex flex-col items-center justify-center p-8 text-center">
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.28),transparent_65%)]" />
                      <div className="relative rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-md">
                        <Trophy3D className="mx-auto h-14 w-14" />
                        <p className="mt-3 text-xs font-mono uppercase tracking-widest text-slate-200">
                          {featuredTournament.format} · {featuredTournament.game_mode}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-[#3B82F6]">
                        {featuredTournament.format}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{featuredTournament.game_mode}</span>
                      <span aria-hidden="true">·</span>
                      <span className={`font-semibold ${getStatusLabelStyle(featuredTournament.status)}`}>
                        {featuredTournament.status}
                      </span>
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-display font-bold text-slate-950 dark:text-white">
                      {featuredTournament.name}
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {featuredTournament.description}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 border-y border-slate-200/70 dark:border-white/10 py-4 text-sm">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Entry Fee</p>
                      <p className="mt-0.5 font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                        {Number(featuredTournament.entry_fee) > 0
                          ? `${featuredTournament.entry_fee} ${currency}`
                          : 'Free'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Prize Pool</p>
                      <p className="mt-0.5 font-mono font-semibold tabular-nums text-amber-600 dark:text-amber-400">
                        {featuredTournament.prize_pool}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Confirmed / Slots</p>
                      <p className="mt-0.5 font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                        {featuredTournament.confirmed_slots} / {featuredTournament.max_slots}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Reg. Deadline</p>
                      <p className="mt-0.5 text-xs font-medium text-slate-800 dark:text-slate-200">
                        {new Date(featuredTournament.registration_deadline).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Match Date</p>
                      <p className="mt-0.5 text-xs font-medium text-slate-800 dark:text-slate-200">
                        {new Date(featuredTournament.tournament_date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <Link
                      to={`/tournaments/${featuredTournament.id}`}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl liquid-btn-primary px-6 text-sm font-semibold text-white"
                    >
                      <span>Join Now</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      to={`/tournaments/${featuredTournament.id}`}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-2xl liquid-btn-glass px-5 text-sm font-semibold text-slate-800 dark:text-slate-100"
                    >
                      View Bracket & Rules
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              <div className="liquid-glass rounded-3xl p-10 text-center space-y-3">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl liquid-glass-subtle">
                  <Trophy3D className="h-8 w-8" />
                </div>
                <h3 className="text-base font-display font-bold text-slate-900 dark:text-white">
                  No Featured Tournament Published Yet
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                  Published featured competitions from Supabase will appear here automatically.
                </p>
              </div>
            )}
          </section>
        )}

        {/* UPCOMING TOURNAMENTS WITH LIQUID GLASS SEGMENTED FILTER */}
        {branding.show_upcoming_section && (
          <section aria-labelledby="upcoming-heading" className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl liquid-glass-subtle">
                  <Calendar3D className="h-6 w-6" />
                </div>
                <div>
                  <h2
                    id="upcoming-heading"
                    className="text-2xl sm:text-3xl font-display font-bold text-slate-950 dark:text-white"
                  >
                    Upcoming Tournaments
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                    Filter competitions by format and reserve your bracket slot.
                  </p>
                </div>
              </div>

              <div
                role="tablist"
                aria-label="Tournament format filter"
                className="flex items-center gap-1 overflow-x-auto no-scrollbar rounded-2xl liquid-segment p-1 max-w-full"
              >
                {(['All', '1v1', '2v2', 'Friendly', 'Special Events'] as FormatFilter[]).map(
                  (tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setFilter(tab)}
                      className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                        filter === tab
                          ? 'liquid-glass-elevated text-slate-950 dark:text-white'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {tab}
                    </button>
                  )
                )}
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-80 animate-pulse rounded-3xl liquid-glass" />
                ))}
              </div>
            ) : filteredUpcoming.length > 0 ? (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredUpcoming.slice(0, 3).map((t) => (
                    <TournamentCard key={t.id} tournament={t} />
                  ))}
                </div>
                <AdSlot placement="between_tournaments" />
                {filteredUpcoming.length > 3 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredUpcoming.slice(3, 6).map((t) => (
                      <TournamentCard key={t.id} tournament={t} />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="liquid-glass rounded-3xl p-10 text-center space-y-3">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl liquid-glass-subtle">
                  <Calendar3D className="h-8 w-8" />
                </div>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  No published tournaments found{filter !== 'All' ? ` for ${filter}` : ''}.
                </p>
              </div>
            )}
          </section>
        )}

        <AdSlot placement="homepage_content" />

        {/* LIVE MATCHES & RECENT RESULTS */}
        {(branding.show_live_matches_section || branding.show_recent_results_section) && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
            {branding.show_live_matches_section && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-xl font-display font-bold text-slate-950 dark:text-white flex items-center gap-2.5">
                    <LivePulse3D className="h-6 w-6" />
                    <span>Live Matches</span>
                  </h2>
                  <Link to="/matches" className="text-xs font-semibold text-[#8B5CF6]">
                    View schedule →
                  </Link>
                </div>

                {liveMatches.length > 0 ? (
                  <div className="space-y-3">
                    {liveMatches.map((m) => (
                      <div key={m.id} className="liquid-glass rounded-2xl p-4 sm:p-5">
                        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2.5">
                          <span className="truncate pr-2">
                            {m.tournament?.name || 'Tournament'} · {m.round_name}
                          </span>
                          <span className="font-semibold text-rose-500 shrink-0">LIVE</span>
                        </div>
                        <div className="flex items-center justify-between gap-3 text-sm font-semibold text-slate-900 dark:text-white">
                          <span className="truncate flex-1 min-w-0">
                            {m.player1?.efootball_username || m.player1?.full_name || 'TBD'}
                          </span>
                          <span className="font-mono tabular-nums rounded-xl liquid-glass-subtle px-3.5 py-1.5 shrink-0">
                            {m.player1_score ?? 0} : {m.player2_score ?? 0}
                          </span>
                          <span className="truncate flex-1 min-w-0 text-right">
                            {m.player2?.efootball_username || m.player2?.full_name || 'TBD'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="liquid-glass rounded-2xl p-8 text-center space-y-2.5">
                    <LivePulse3D className="mx-auto h-8 w-8" />
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      No live matches are currently in progress.
                    </p>
                  </div>
                )}
              </div>
            )}

            {branding.show_recent_results_section && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-xl font-display font-bold text-slate-950 dark:text-white flex items-center gap-2.5">
                    <MatchBall3D className="h-6 w-6" />
                    <span>Recent Results</span>
                  </h2>
                  <Link to="/matches" className="text-xs font-semibold text-[#8B5CF6]">
                    All results →
                  </Link>
                </div>

                {recentResults.length > 0 ? (
                  <div className="space-y-3">
                    {recentResults.map((m) => (
                      <div key={m.id} className="liquid-glass rounded-2xl p-4 sm:p-5">
                        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2.5 gap-2">
                          <span className="truncate">
                            {m.tournament?.name || 'Tournament'} · {m.round_name}
                          </span>
                          {m.winner && (
                            <span className="font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                              Winner: {m.winner.efootball_username || m.winner.full_name}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center justify-between gap-3 text-sm font-semibold text-slate-900 dark:text-white">
                          <span className="truncate flex-1 min-w-0">
                            {m.player1?.efootball_username || m.player1?.full_name || 'Player 1'}
                          </span>
                          <span className="font-mono tabular-nums rounded-xl liquid-glass-subtle px-3.5 py-1.5 text-slate-800 dark:text-slate-100 shrink-0">
                            {m.player1_score ?? 0} - {m.player2_score ?? 0}
                          </span>
                          <span className="truncate flex-1 min-w-0 text-right">
                            {m.player2?.efootball_username || m.player2?.full_name || 'Player 2'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="liquid-glass rounded-2xl p-8 text-center space-y-2.5">
                    <MatchBall3D className="mx-auto h-8 w-8" />
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Completed match scores will appear here once fixtures conclude.
                    </p>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* LEADERBOARD PREVIEW & ANNOUNCEMENTS */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
          {branding.show_leaderboard_section && (
            <div
              className={
                branding.show_announcements_section
                  ? 'lg:col-span-7 space-y-4'
                  : 'lg:col-span-12 space-y-4'
              }
            >
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-display font-bold text-slate-950 dark:text-white flex items-center gap-2.5">
                  <Users3D className="h-6 w-6" />
                  <span>Leaderboard Preview</span>
                </h2>
                <Link to="/leaderboard" className="text-xs font-semibold text-[#8B5CF6]">
                  Full standings →
                </Link>
              </div>

              <div className="liquid-glass overflow-hidden rounded-3xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200/70 dark:border-white/10 text-xs text-slate-500 dark:text-slate-400">
                      <tr>
                        <th className="px-4 py-3.5 font-medium">#</th>
                        <th className="px-4 py-3.5 font-medium">Player</th>
                        <th className="px-4 py-3.5 font-medium text-right">W-D-L</th>
                        <th className="px-4 py-3.5 font-medium text-right">PTS</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/50 dark:divide-white/5">
                      {leaders.length > 0 ? (
                        leaders.map((player, idx) => (
                          <tr
                            key={player.id}
                            className="hover:bg-white/40 dark:hover:bg-white/[0.03] transition-colors"
                          >
                            <td className="px-4 py-3.5 font-mono tabular-nums font-bold text-[#8B5CF6]">
                              {idx + 1}
                            </td>
                            <td className="px-4 py-3.5">
                              <p className="font-semibold text-slate-900 dark:text-white">
                                {player.efootball_username}
                              </p>
                              <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                                {player.efootball_user_id}
                              </p>
                            </td>
                            <td className="px-4 py-3.5 text-right font-mono tabular-nums text-xs text-slate-600 dark:text-slate-300">
                              {player.wins}-{player.draws}-{player.losses}
                            </td>
                            <td className="px-4 py-3.5 text-right font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                              {player.points}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td
                            colSpan={4}
                            className="px-4 py-10 text-center text-sm text-slate-500 dark:text-slate-400"
                          >
                            Player rankings populate as tournament matches are completed.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {branding.show_announcements_section && (
            <div
              className={
                branding.show_leaderboard_section
                  ? 'lg:col-span-5 space-y-4'
                  : 'lg:col-span-12 space-y-4'
              }
            >
              <h2 className="text-xl font-display font-bold text-slate-950 dark:text-white flex items-center gap-2.5">
                <Megaphone3D className="h-6 w-6" />
                <span>Announcements</span>
              </h2>
              {announcements.length > 0 ? (
                <div className="space-y-3">
                  {announcements.map((item) => (
                    <article key={item.id} className="liquid-glass rounded-2xl p-4 sm:p-5 space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#8B5CF6] capitalize">
                          {item.priority}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {new Date(item.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {item.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {item.body}
                      </p>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="liquid-glass rounded-3xl p-8 text-center space-y-2.5">
                  <Megaphone3D className="mx-auto h-8 w-8" />
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    No administrator announcements posted yet.
                  </p>
                </div>
              )}

              <AdSlot placement="sidebar" />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
