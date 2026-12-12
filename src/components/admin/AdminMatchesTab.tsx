import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { sanitizeExternalUrl, supabase } from '@/src/lib/supabase';
import type { Match, MatchStatus, Profile, Tournament } from '@/src/types/database';

interface AdminMatchesTabProps {
  matches: Match[];
  tournaments: Tournament[];
  users: Profile[];
  onRefresh: () => Promise<void>;
}

export function AdminMatchesTab({
  matches,
  tournaments,
  users,
  onRefresh,
}: AdminMatchesTabProps) {
  const [form, setForm] = useState({
    tournament_id: tournaments[0]?.id || '',
    round_name: 'Quarter-finals',
    match_number: '1',
    player1_id: '',
    player2_id: '',
    scheduled_at: '',
  });
  const [scoreEdit, setScoreEdit] = useState<{
    id: string;
    p1Score: string;
    p2Score: string;
    winnerId: string;
    status: MatchStatus;
    disputeNotes: string;
  } | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleCreateMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setFeedback(null);

    const { error } = await supabase.from('matches').insert({
      tournament_id: form.tournament_id || tournaments[0]?.id,
      round_name: form.round_name.trim() || 'Round 1',
      match_number: Number(form.match_number) || 1,
      player1_id: form.player1_id || null,
      player2_id: form.player2_id || null,
      scheduled_at: form.scheduled_at ? new Date(form.scheduled_at).toISOString() : null,
      status: 'scheduled',
    });

    setBusy(false);
    if (error) {
      setFeedback(`Error: ${error.message}`);
    } else {
      setFeedback('Match fixture created.');
      await onRefresh();
    }
  };

  const handleSaveScore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !scoreEdit) return;
    setBusy(true);
    setFeedback(null);

    const { error } = await supabase.rpc('admin_record_match_result', {
      p_match_id: scoreEdit.id,
      p_player1_score: scoreEdit.p1Score === '' ? null : Number(scoreEdit.p1Score),
      p_player2_score: scoreEdit.p2Score === '' ? null : Number(scoreEdit.p2Score),
      p_winner_id: scoreEdit.winnerId || null,
      p_status: scoreEdit.status,
      p_dispute_notes: scoreEdit.disputeNotes.trim() || null,
    });

    setBusy(false);
    if (error) {
      setFeedback(`Error: ${error.message}`);
    } else {
      setFeedback('Match result saved and global leaderboard recalculated.');
      setScoreEdit(null);
      await onRefresh();
    }
  };

  const handleDeleteMatch = async (id: string) => {
    if (!supabase) return;
    const { error } = await supabase.from('matches').delete().eq('id', id);
    if (error) {
      setFeedback(`Error: ${error.message}`);
    } else {
      setFeedback('Match deleted.');
      await onRefresh();
    }
  };

  return (
    <div className="space-y-6">
      {feedback && (
        <div className="liquid-glass rounded-2xl border-[#3B82F6]/30 bg-[#3B82F6]/10 px-4 py-2.5 text-xs text-slate-800 dark:text-slate-200">
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <form
          onSubmit={handleCreateMatch}
          className="xl:col-span-4 liquid-glass rounded-3xl p-5 space-y-3 h-fit"
        >
          <h2 className="text-base font-display font-bold text-slate-950 dark:text-white">
            Create Match Fixture
          </h2>

          <div>
            <label className="block text-[11px] text-slate-500 mb-1">Tournament *</label>
            <select
              required
              value={form.tournament_id || tournaments[0]?.id || ''}
              onChange={(e) => setForm((p) => ({ ...p, tournament_id: e.target.value }))}
              className="w-full min-h-[38px] rounded-xl liquid-input px-3 py-2 text-xs"
            >
              {tournaments.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] text-slate-500 mb-1">Round Name</label>
              <select
                value={form.round_name}
                onChange={(e) => setForm((p) => ({ ...p, round_name: e.target.value }))}
                className="w-full min-h-[38px] rounded-xl liquid-input px-2.5 py-2 text-xs"
              >
                <option value="Round of 32">Round of 32</option>
                <option value="Round of 16">Round of 16</option>
                <option value="Quarter-finals">Quarter-finals</option>
                <option value="Semi-finals">Semi-finals</option>
                <option value="Finals">Finals</option>
                <option value="Group Stage">Group Stage</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-slate-500 mb-1">Match #</label>
              <input
                type="number"
                min="1"
                value={form.match_number}
                onChange={(e) => setForm((p) => ({ ...p, match_number: e.target.value }))}
                className="w-full min-h-[38px] rounded-xl liquid-input px-3 py-2 font-mono text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-slate-500 mb-1">Player 1</label>
            <select
              value={form.player1_id}
              onChange={(e) => setForm((p) => ({ ...p, player1_id: e.target.value }))}
              className="w-full min-h-[38px] rounded-xl liquid-input px-3 py-2 text-xs"
            >
              <option value="">TBD</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.efootball_username} ({u.efootball_user_id})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-slate-500 mb-1">Player 2</label>
            <select
              value={form.player2_id}
              onChange={(e) => setForm((p) => ({ ...p, player2_id: e.target.value }))}
              className="w-full min-h-[38px] rounded-xl liquid-input px-3 py-2 text-xs"
            >
              <option value="">TBD</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.efootball_username} ({u.efootball_user_id})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-slate-500 mb-1">Scheduled Date & Time</label>
            <input
              type="datetime-local"
              value={form.scheduled_at}
              onChange={(e) => setForm((p) => ({ ...p, scheduled_at: e.target.value }))}
              className="w-full min-h-[38px] rounded-xl liquid-input px-3 py-2 text-xs"
            />
          </div>

          <button
            type="submit"
            disabled={busy || tournaments.length === 0}
            className="w-full min-h-[42px] rounded-2xl liquid-btn-primary disabled:opacity-50 py-2.5 text-xs font-semibold text-white cursor-pointer"
          >
            Create Match
          </button>
        </form>

        <div className="xl:col-span-8 space-y-4">
          {scoreEdit && (
            <form
              onSubmit={handleSaveScore}
              className="liquid-glass-elevated rounded-3xl border-[#8B5CF6]/45 p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Update Score & Resolve Match
                </h3>
                <button
                  type="button"
                  onClick={() => setScoreEdit(null)}
                  className="text-xs font-semibold text-slate-500 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">P1 Score</label>
                  <input
                    type="number"
                    min="0"
                    value={scoreEdit.p1Score}
                    onChange={(e) =>
                      setScoreEdit((p) => (p ? { ...p, p1Score: e.target.value } : null))
                    }
                    className="w-full min-h-[38px] rounded-xl liquid-input px-3 py-2 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">P2 Score</label>
                  <input
                    type="number"
                    min="0"
                    value={scoreEdit.p2Score}
                    onChange={(e) =>
                      setScoreEdit((p) => (p ? { ...p, p2Score: e.target.value } : null))
                    }
                    className="w-full min-h-[38px] rounded-xl liquid-input px-3 py-2 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Status</label>
                  <select
                    value={scoreEdit.status}
                    onChange={(e) =>
                      setScoreEdit((p) =>
                        p ? { ...p, status: e.target.value as MatchStatus } : null
                      )
                    }
                    className="w-full min-h-[38px] rounded-xl liquid-input px-2.5 py-2 text-xs"
                  >
                    <option value="scheduled">scheduled</option>
                    <option value="live">live</option>
                    <option value="disputed">disputed</option>
                    <option value="completed">completed</option>
                    <option value="cancelled">cancelled</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Winner</label>
                  <select
                    value={scoreEdit.winnerId}
                    onChange={(e) =>
                      setScoreEdit((p) => (p ? { ...p, winnerId: e.target.value } : null))
                    }
                    className="w-full min-h-[38px] rounded-xl liquid-input px-2.5 py-2 text-xs"
                  >
                    <option value="">None / Draw</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.efootball_username}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <input
                type="text"
                placeholder="Dispute / Referee Notes (optional)"
                value={scoreEdit.disputeNotes}
                onChange={(e) =>
                  setScoreEdit((p) => (p ? { ...p, disputeNotes: e.target.value } : null))
                }
                className="w-full min-h-[38px] rounded-xl liquid-input px-3 py-2 text-xs"
              />
              <button
                type="submit"
                disabled={busy}
                className="rounded-xl bg-emerald-600 hover:bg-emerald-500 px-5 py-2.5 text-xs font-semibold text-white cursor-pointer"
              >
                Save Result & Recalculate Standings
              </button>
            </form>
          )}

          <div className="space-y-3">
            <h2 className="text-base font-display font-bold text-slate-950 dark:text-white">
              Scheduled & Completed Matches ({matches.length})
            </h2>
            {matches.map((m) => {
              const safeShot = sanitizeExternalUrl(m.screenshot_url);
              return (
                <div
                  key={m.id}
                  className="liquid-glass flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl p-4 text-xs"
                >
                  <div className="min-w-0">
                    <p className="text-slate-500 truncate">
                      {m.tournament?.name} · {m.round_name} #{m.match_number} ·{' '}
                      <span className="uppercase font-semibold">{m.status}</span>
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                      {m.player1?.efootball_username || 'TBD'} ({m.player1_score ?? '-'}) vs (
                      {m.player2_score ?? '-'}) {m.player2?.efootball_username || 'TBD'}
                    </p>
                    {safeShot && (
                      <a
                        href={safeShot}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-block text-[#3B82F6] hover:underline"
                      >
                        View submitted match screenshot
                      </a>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setScoreEdit({
                          id: m.id,
                          p1Score: m.player1_score !== null ? String(m.player1_score) : '0',
                          p2Score: m.player2_score !== null ? String(m.player2_score) : '0',
                          winnerId: m.winner_id || '',
                          status: m.status,
                          disputeNotes: m.dispute_notes || '',
                        })
                      }
                      className="rounded-xl liquid-btn-glass px-3.5 py-1.5 font-semibold cursor-pointer"
                    >
                      Score / Resolve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteMatch(m.id)}
                      aria-label="Delete match"
                      className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2 text-rose-500 hover:bg-rose-500/20 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
