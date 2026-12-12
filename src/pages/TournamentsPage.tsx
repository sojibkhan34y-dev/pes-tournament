import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { supabase } from '@/src/lib/supabase';
import { SupabaseNotice } from '@/src/components/SupabaseNotice';
import { TournamentCard } from '@/src/components/TournamentCard';
import { AdSlot } from '@/src/components/AdSlot';
import { Trophy3D } from '@/src/components/Icons3D';
import type { Tournament, TournamentStatus } from '@/src/types/database';

type FormatFilter = 'All' | '1v1' | '2v2' | 'Friendly' | 'Special Events' | 'Custom';

export function TournamentsPage() {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [format, setFormat] = useState<FormatFilter>('All');
  const [status, setStatus] = useState<'All' | TournamentStatus>('All');

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    supabase
      .from('tournaments')
      .select('*')
      .eq('is_published', true)
      .order('is_featured', { ascending: false })
      .order('tournament_date', { ascending: true })
      .then(({ data }) => {
        setTournaments((data as Tournament[]) || []);
        setLoading(false);
      });
  }, []);

  const filtered = tournaments.filter((t) => {
    const matchesSearch =
      !search.trim() ||
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.game_mode.toLowerCase().includes(search.toLowerCase());
    const matchesFormat = format === 'All' || t.format === format;
    const matchesStatus = status === 'All' || t.status === status;
    return matchesSearch && matchesFormat && matchesStatus;
  });

  return (
    <div className="mx-auto max-w-7xl px-3 py-8 sm:px-6 sm:py-10 lg:px-8 space-y-6 sm:space-y-8">
      <div className="flex items-center gap-3.5">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl liquid-glass-subtle shrink-0">
          <Trophy3D className="h-7 w-7" />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-950 dark:text-white">
            eFootball Tournaments
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Browse verified 1v1, 2v2, Friendly, and Special Event competitions.
          </p>
        </div>
      </div>

      <SupabaseNotice context="tournaments catalog" />

      <div className="liquid-glass rounded-3xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1 lg:max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tournament or game mode..."
            className="w-full min-h-[42px] rounded-2xl liquid-input py-2 pl-10 pr-4 text-sm text-slate-900 dark:text-white"
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 min-w-0">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar rounded-2xl liquid-segment p-1 max-w-full">
            {(['All', '1v1', '2v2', 'Friendly', 'Special Events', 'Custom'] as FormatFilter[]).map(
              (f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFormat(f)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    format === f
                      ? 'liquid-glass-elevated text-slate-950 dark:text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {f}
                </button>
              )
            )}
          </div>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as 'All' | TournamentStatus)}
            aria-label="Filter by tournament status"
            className="min-h-[42px] rounded-2xl liquid-input px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100"
          >
            <option value="All">All Statuses</option>
            <option value="Registration Open">Registration Open</option>
            <option value="Upcoming">Upcoming</option>
            <option value="Registration Full">Registration Full</option>
            <option value="Ongoing">Ongoing</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-80 animate-pulse rounded-3xl liquid-glass" />
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.slice(0, 3).map((t) => (
              <TournamentCard key={t.id} tournament={t} />
            ))}
          </div>
          <AdSlot placement="between_tournaments" />
          {filtered.length > 3 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.slice(3).map((t) => (
                <TournamentCard key={t.id} tournament={t} />
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="liquid-glass rounded-3xl p-12 text-center space-y-3">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl liquid-glass-subtle">
            <Trophy3D className="h-8 w-8" />
          </div>
          <h2 className="text-base font-display font-bold text-slate-900 dark:text-white">
            No Matching Tournaments
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Adjust your filters or check back when new tournaments are published.
          </p>
        </div>
      )}
    </div>
  );
}
