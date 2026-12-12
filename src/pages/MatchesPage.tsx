import { useCallback, useEffect, useState } from 'react';
import { Radio, Upload } from 'lucide-react';
import { supabase, uploadImageToBucket, validateImageUpload } from '@/src/lib/supabase';
import { useAuth } from '@/src/contexts/AuthContext';
import { SupabaseNotice } from '@/src/components/SupabaseNotice';
import { Calendar3D, MatchBall3D } from '@/src/components/Icons3D';
import type { Match, MatchStatus } from '@/src/types/database';

export function MatchesPage() {
  const { user } = useAuth();
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'all' | MatchStatus>('all');
  const [uploadingMatchId, setUploadingMatchId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadMatches = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from('matches')
      .select(
        '*, tournament:tournaments(id,name,allow_player_result_submission), player1:profiles!matches_player1_id_fkey(id,full_name,efootball_username,efootball_user_id), player2:profiles!matches_player2_id_fkey(id,full_name,efootball_username,efootball_user_id), winner:profiles!matches_winner_id_fkey(id,full_name,efootball_username)'
      )
      .order('scheduled_at', { ascending: false })
      .limit(100);

    setMatches((data as Match[]) || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadMatches();
  }, [loadMatches]);

  const handlePlayerScreenshotUpload = async (matchId: string, file: File) => {
    if (!supabase || !user) return;
    const err = validateImageUpload(file);
    if (err) {
      setFeedback(err);
      return;
    }
    setUploadingMatchId(matchId);
    setFeedback(null);
    try {
      const url = await uploadImageToBucket('match-screenshots', user.id, file);
      const { error: updateErr } = await supabase
        .from('matches')
        .update({ screenshot_url: url, submitted_by: user.id })
        .eq('id', matchId);
      if (updateErr) throw new Error(updateErr.message);
      setFeedback('Match result screenshot uploaded for administrator verification.');
      await loadMatches();
    } catch (e) {
      setFeedback(e instanceof Error ? e.message : 'Failed to upload match screenshot.');
    } finally {
      setUploadingMatchId(null);
    }
  };

  const filtered = matches.filter((m) => statusFilter === 'all' || m.status === statusFilter);

  return (
    <div className="mx-auto max-w-7xl px-3 py-8 sm:px-6 sm:py-10 lg:px-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl liquid-glass-subtle shrink-0">
            <MatchBall3D className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-950 dark:text-white">
              Matches & Fixtures
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Track live kickoffs, upcoming schedules, and verified final scores.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar rounded-2xl liquid-segment p-1 max-w-full">
          {(['all', 'live', 'scheduled', 'completed', 'disputed'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold capitalize whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                statusFilter === tab
                  ? 'liquid-glass-elevated text-slate-950 dark:text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <SupabaseNotice context="match schedules and results" />

      {feedback && (
        <div className="liquid-glass rounded-2xl border-[#3B82F6]/30 bg-[#3B82F6]/10 px-4 py-3 text-xs text-slate-800 dark:text-slate-200">
          {feedback}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-3xl liquid-glass" />
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {filtered.map((m) => {
            const isParticipant = user && (m.player1_id === user.id || m.player2_id === user.id);
            const canSubmitScreenshot =
              isParticipant &&
              (m.status === 'scheduled' || m.status === 'live') &&
              (m.tournament as unknown as { allow_player_result_submission?: boolean })
                ?.allow_player_result_submission;

            return (
              <div key={m.id} className="liquid-glass rounded-3xl p-5 space-y-4">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="truncate">
                    {m.tournament?.name || 'Tournament'} · {m.round_name} #{m.match_number}
                  </span>
                  <span
                    className={`font-semibold uppercase shrink-0 ${
                      m.status === 'live'
                        ? 'text-rose-500 inline-flex items-center gap-1'
                        : m.status === 'completed'
                        ? 'text-emerald-500'
                        : m.status === 'disputed'
                        ? 'text-amber-500'
                        : 'text-[#3B82F6]'
                    }`}
                  >
                    {m.status === 'live' && <Radio className="h-3 w-3" />}
                    {m.status}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-900 dark:text-white truncate">
                      {m.player1?.efootball_username || m.player1?.full_name || 'TBD'}
                    </p>
                    <p className="text-[11px] font-mono text-slate-500 truncate">
                      {m.player1?.efootball_user_id || ''}
                    </p>
                  </div>

                  <div className="liquid-glass-subtle rounded-2xl px-4 py-2 font-mono text-base font-bold tabular-nums text-slate-900 dark:text-white shrink-0">
                    {m.player1_score ?? '-'} : {m.player2_score ?? '-'}
                  </div>

                  <div className="flex-1 min-w-0 text-right">
                    <p className="font-semibold text-slate-900 dark:text-white truncate">
                      {m.player2?.efootball_username || m.player2?.full_name || 'TBD'}
                    </p>
                    <p className="text-[11px] font-mono text-slate-500 truncate">
                      {m.player2?.efootball_user_id || ''}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 dark:border-white/10 pt-3 text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar3D className="h-4 w-4" />
                    <span>
                      {m.scheduled_at ? new Date(m.scheduled_at).toLocaleString() : 'Schedule TBD'}
                    </span>
                  </span>

                  {m.winner && (
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      Winner: {m.winner.efootball_username || m.winner.full_name}
                    </span>
                  )}

                  {canSubmitScreenshot && (
                    <label className="inline-flex items-center gap-1.5 rounded-xl liquid-btn-glass px-3 py-1.5 font-semibold text-[#8B5CF6] cursor-pointer">
                      <Upload className="h-3.5 w-3.5" />
                      <span>
                        {uploadingMatchId === m.id ? 'Uploading...' : 'Submit Match Screenshot'}
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="sr-only"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handlePlayerScreenshotUpload(m.id, file);
                        }}
                      />
                    </label>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="liquid-glass rounded-3xl p-12 text-center space-y-3">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl liquid-glass-subtle">
            <MatchBall3D className="h-8 w-8" />
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No matches found for this filter.
          </p>
        </div>
      )}
    </div>
  );
}
