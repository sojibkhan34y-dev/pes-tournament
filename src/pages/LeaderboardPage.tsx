import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { supabase } from '@/src/lib/supabase';
import { SupabaseNotice } from '@/src/components/SupabaseNotice';
import { Chart3D, Trophy3D } from '@/src/components/Icons3D';
import type { Profile } from '@/src/types/database';

export function LeaderboardPage() {
  const [players, setPlayers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    supabase
      .from('profiles')
      .select('*')
      .eq('is_suspended', false)
      .order('points', { ascending: false })
      .order('wins', { ascending: false })
      .order('goals_for', { ascending: false })
      .limit(100)
      .then(({ data }) => {
        setPlayers((data as Profile[]) || []);
        setLoading(false);
      });
  }, []);

  const filtered = players.filter((p) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      p.efootball_username.toLowerCase().includes(q) ||
      p.efootball_user_id.toLowerCase().includes(q) ||
      p.full_name.toLowerCase().includes(q)
    );
  });

  return (
    <div className="mx-auto max-w-7xl px-3 py-8 sm:px-6 sm:py-10 lg:px-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl liquid-glass-subtle shrink-0">
            <Chart3D className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-950 dark:text-white">
              Global Leaderboard
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Standings computed from verified match results (Win = 3 pts, Draw = 1 pt).
            </p>
          </div>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search player or eFootball ID..."
            className="w-full min-h-[42px] rounded-2xl liquid-input py-2 pl-10 pr-4 text-sm text-slate-900 dark:text-white"
          />
        </div>
      </div>

      <SupabaseNotice context="global leaderboard" />

      {/* Mobile Cards View */}
      <div className="space-y-3 md:hidden">
        {loading ? (
          <div className="liquid-glass rounded-3xl p-8 text-center text-sm text-slate-500">
            Loading leaderboard standings...
          </div>
        ) : filtered.length > 0 ? (
          filtered.map((p, index) => {
            const gd = p.goals_for - p.goals_against;
            return (
              <div key={p.id} className="liquid-glass rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl liquid-glass-subtle font-mono text-sm font-bold text-[#8B5CF6] shrink-0">
                      #{index + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 dark:text-white truncate">
                        {p.efootball_username}
                      </p>
                      <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                        {p.efootball_user_id}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[10px] uppercase tracking-wider text-slate-500">Points</p>
                    <p className="font-mono text-lg font-bold tabular-nums text-slate-950 dark:text-white">
                      {p.points}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-2 border-t border-slate-200/60 dark:border-white/10 pt-2.5 text-center text-xs">
                  <div>
                    <p className="text-[10px] text-slate-500">W-D-L</p>
                    <p className="font-mono tabular-nums font-semibold">
                      {p.wins}-{p.draws}-{p.losses}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500">GF</p>
                    <p className="font-mono tabular-nums font-semibold">{p.goals_for}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500">GA</p>
                    <p className="font-mono tabular-nums font-semibold">{p.goals_against}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500">GD</p>
                    <p className="font-mono tabular-nums font-semibold">{gd > 0 ? `+${gd}` : gd}</p>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="liquid-glass rounded-3xl p-10 text-center space-y-2.5">
            <Trophy3D className="mx-auto h-9 w-9" />
            <p className="text-sm text-slate-500 dark:text-slate-400">No players ranked yet.</p>
          </div>
        )}
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block liquid-glass overflow-hidden rounded-3xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200/70 dark:border-white/10 text-xs text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-4 py-4 font-medium">Rank</th>
                <th className="px-4 py-4 font-medium">Player</th>
                <th className="px-4 py-4 font-medium">eFootball ID</th>
                <th className="px-4 py-4 font-medium text-right">W</th>
                <th className="px-4 py-4 font-medium text-right">D</th>
                <th className="px-4 py-4 font-medium text-right">L</th>
                <th className="px-4 py-4 font-medium text-right">GF / GA</th>
                <th className="px-4 py-4 font-medium text-right">GD</th>
                <th className="px-4 py-4 font-medium text-right">Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/50 dark:divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan={9} className="px-4 py-10 text-center text-sm text-slate-500">
                    Loading leaderboard standings...
                  </td>
                </tr>
              ) : filtered.length > 0 ? (
                filtered.map((p, index) => {
                  const gd = p.goals_for - p.goals_against;
                  return (
                    <tr
                      key={p.id}
                      className="hover:bg-white/40 dark:hover:bg-white/[0.03] transition-colors"
                    >
                      <td className="px-4 py-3.5 font-mono tabular-nums font-bold text-[#8B5CF6]">
                        {index + 1}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {p.efootball_username}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{p.full_name}</p>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-300">
                        {p.efootball_user_id}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                        {p.wins}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                        {p.draws}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono tabular-nums text-rose-500">
                        {p.losses}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono tabular-nums text-xs text-slate-600 dark:text-slate-300">
                        {p.goals_for} / {p.goals_against}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-200">
                        {gd > 0 ? `+${gd}` : gd}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono tabular-nums font-bold text-slate-950 dark:text-white">
                        {p.points}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center">
                    <Trophy3D className="mx-auto h-9 w-9" />
                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                      No players ranked yet.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
