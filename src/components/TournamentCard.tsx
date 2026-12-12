import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Calendar3D, MatchBall3D, Trophy3D, Users3D } from '@/src/components/Icons3D';
import { isRealAssetUrl } from '@/src/lib/supabase';
import type { Tournament } from '@/src/types/database';
import { useSite } from '@/src/contexts/SiteContext';

interface TournamentCardProps {
  tournament: Tournament;
}

export function getStatusLabelStyle(status: Tournament['status']) {
  switch (status) {
    case 'Registration Open':
      return 'text-emerald-600 dark:text-emerald-400';
    case 'Ongoing':
      return 'text-[#8B5CF6]';
    case 'Registration Full':
      return 'text-amber-600 dark:text-amber-400';
    case 'Completed':
      return 'text-slate-500 dark:text-slate-400';
    case 'Cancelled':
      return 'text-rose-600 dark:text-rose-400';
    default:
      return 'text-[#3B82F6]';
  }
}

export function TournamentCard({ tournament }: TournamentCardProps) {
  const { website } = useSite();
  const poster = isRealAssetUrl(tournament.poster_url);
  const currency = website.default_currency || 'BDT';
  const formatLabel =
    tournament.format === 'Custom' && tournament.custom_format_label
      ? tournament.custom_format_label
      : tournament.format;

  const progressPct = Math.min(
    100,
    Math.round((tournament.confirmed_slots / Math.max(1, tournament.max_slots)) * 100)
  );

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl liquid-glass transition-all duration-300 hover:-translate-y-0.5 hover:border-[#8B5CF6]/45">
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-gradient-to-br from-slate-900 via-[#121C36] to-[#1D1538]">
        {poster ? (
          <>
            <img
              src={poster}
              alt={tournament.name}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060913]/90 via-[#060913]/25 to-transparent" />
          </>
        ) : (
          <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
            <div className="absolute -top-10 -right-8 h-36 w-36 rounded-full bg-[#8B5CF6]/30 blur-2xl" />
            <div className="absolute -bottom-10 -left-8 h-36 w-36 rounded-full bg-[#3B82F6]/25 blur-2xl" />
            <div className="relative flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-5 py-3 backdrop-blur-md">
              <MatchBall3D className="h-9 w-9" />
              <div className="text-left">
                <p className="text-[11px] font-mono uppercase tracking-wider text-slate-300">
                  {formatLabel}
                </p>
                <p className="text-sm font-display font-bold text-white">{tournament.game_mode}</p>
              </div>
            </div>
          </div>
        )}

        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 text-xs text-slate-100">
          <span className="font-medium truncate">
            {formatLabel} · {tournament.game_mode}
          </span>
          <span
            className={`font-semibold ${getStatusLabelStyle(
              tournament.status
            )} rounded-lg bg-[#060913]/75 backdrop-blur-md px-2.5 py-0.5 border border-white/10 shrink-0`}
          >
            {tournament.status}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="text-lg font-display font-bold text-slate-900 dark:text-white line-clamp-1">
          {tournament.name}
        </h3>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300/90 line-clamp-2">
          {tournament.description || 'Competitive verified eFootball Mobile tournament.'}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-200/70 dark:border-white/10 pt-4 text-sm">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Entry Fee</p>
            <p className="mt-0.5 font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
              {Number(tournament.entry_fee) > 0 ? `${tournament.entry_fee} ${currency}` : 'Free'}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Trophy3D className="h-4 w-4" />
              <span>Prize Pool</span>
            </p>
            <p className="mt-0.5 font-mono font-semibold tabular-nums text-amber-600 dark:text-amber-400">
              {tournament.prize_pool}
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <Users3D className="h-4 w-4" />
              <span>Confirmed Slots</span>
            </span>
            <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
              {tournament.confirmed_slots} / {tournament.max_slots}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full liquid-segment">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] via-[#6366F1] to-[#3B82F6] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-200/70 dark:border-white/10 flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Calendar3D className="h-4 w-4" />
            <span>{new Date(tournament.tournament_date).toLocaleDateString()}</span>
          </span>
          <Link
            to={`/tournaments/${tournament.id}`}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl liquid-btn-primary px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0"
          >
            <span>View & Join</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
