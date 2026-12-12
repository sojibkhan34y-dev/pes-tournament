import React, { useState } from 'react';
import { Plus, Trash2, Upload } from 'lucide-react';
import { supabase, uploadImageToBucket, validateImageUpload } from '@/src/lib/supabase';
import type { Tournament, TournamentFormat, TournamentStatus } from '@/src/types/database';

interface AdminTournamentsTabProps {
  tournaments: Tournament[];
  currentUserId: string;
  onRefresh: () => Promise<void>;
}

const EMPTY_FORM = {
  id: '',
  name: '',
  slug: '',
  description: '',
  poster_url: '',
  format: '1v1' as TournamentFormat,
  custom_format_label: '',
  game_mode: 'Dream Team',
  entry_fee: '100',
  prize_pool: '2000 BDT',
  max_slots: '32',
  registration_deadline: '',
  tournament_date: '',
  match_schedule: '',
  rules: '',
  status: 'Registration Open' as TournamentStatus,
  is_featured: false,
  is_published: true,
  allow_player_result_submission: false,
};

export function AdminTournamentsTab({
  tournaments,
  currentUserId,
  onRefresh,
}: AdminTournamentsTabProps) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploadingPoster, setUploadingPoster] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const editTournament = (t: Tournament) => {
    setForm({
      id: t.id,
      name: t.name,
      slug: t.slug,
      description: t.description,
      poster_url: t.poster_url || '',
      format: t.format,
      custom_format_label: t.custom_format_label || '',
      game_mode: t.game_mode,
      entry_fee: String(t.entry_fee),
      prize_pool: t.prize_pool,
      max_slots: String(t.max_slots),
      registration_deadline: t.registration_deadline.slice(0, 16),
      tournament_date: t.tournament_date.slice(0, 16),
      match_schedule: t.match_schedule,
      rules: t.rules,
      status: t.status,
      is_featured: t.is_featured,
      is_published: t.is_published,
      allow_player_result_submission: t.allow_player_result_submission,
    });
    setFeedback(null);
  };

  const handlePosterUpload = async (file: File) => {
    const err = validateImageUpload(file);
    if (err) {
      setFeedback(`Error: ${err}`);
      return;
    }
    setUploadingPoster(true);
    try {
      const url = await uploadImageToBucket('tournament-posters', 'posters', file);
      setForm((prev) => ({ ...prev, poster_url: url }));
      setFeedback('Tournament poster uploaded.');
    } catch (e) {
      setFeedback(e instanceof Error ? `Error: ${e.message}` : 'Upload failed.');
    } finally {
      setUploadingPoster(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setSaving(true);
    setFeedback(null);

    const generatedSlug =
      form.slug.trim() ||
      `${form.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')}-${Date.now().toString().slice(-4)}`;

    const payload = {
      name: form.name.trim(),
      slug: generatedSlug,
      description: form.description.trim(),
      poster_url: form.poster_url.trim() || null,
      format: form.format,
      custom_format_label: form.format === 'Custom' ? form.custom_format_label.trim() : null,
      game_mode: form.game_mode.trim() || 'Dream Team',
      entry_fee: Math.max(0, Number(form.entry_fee) || 0),
      prize_pool: form.prize_pool.trim() || '0 BDT',
      max_slots: Math.max(2, Number(form.max_slots) || 32),
      registration_deadline: new Date(form.registration_deadline).toISOString(),
      tournament_date: new Date(form.tournament_date).toISOString(),
      match_schedule: form.match_schedule.trim(),
      rules: form.rules.trim(),
      status: form.status,
      is_featured: form.is_featured,
      is_published: form.is_published,
      allow_player_result_submission: form.allow_player_result_submission,
      created_by: currentUserId,
    };

    const { error } = form.id
      ? await supabase.from('tournaments').update(payload).eq('id', form.id)
      : await supabase.from('tournaments').insert(payload);

    setSaving(false);
    if (error) {
      setFeedback(`Error: ${error.message}`);
    } else {
      setFeedback(form.id ? 'Tournament updated.' : 'Tournament created.');
      setForm(EMPTY_FORM);
      await onRefresh();
    }
  };

  const handleDelete = async (id: string) => {
    if (!supabase) return;
    const { error } = await supabase.from('tournaments').delete().eq('id', id);
    if (error) {
      setFeedback(`Error: ${error.message}`);
    } else {
      setFeedback('Tournament deleted.');
      if (form.id === id) setForm(EMPTY_FORM);
      await onRefresh();
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      <form
        onSubmit={handleSave}
        className="xl:col-span-5 liquid-glass rounded-3xl p-5 space-y-3.5 h-fit"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-display font-bold text-slate-950 dark:text-white">
            {form.id ? 'Edit Tournament' : 'Create Tournament'}
          </h2>
          {form.id && (
            <button
              type="button"
              onClick={() => setForm(EMPTY_FORM)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#8B5CF6] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New</span>
            </button>
          )}
        </div>

        {feedback && (
          <p
            className={`rounded-2xl px-3.5 py-2 text-xs ${
              feedback.startsWith('Error')
                ? 'bg-rose-500/10 text-rose-500'
                : 'bg-emerald-500/10 text-emerald-500'
            }`}
          >
            {feedback}
          </p>
        )}

        <input
          type="text"
          required
          placeholder="Tournament Name *"
          value={form.name}
          onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          className="w-full min-h-[40px] rounded-2xl liquid-input px-3.5 py-2 text-sm"
        />

        <textarea
          rows={3}
          placeholder="Description"
          value={form.description}
          onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
          className="w-full rounded-2xl liquid-input px-3.5 py-2 text-sm"
        />

        <div className="grid grid-cols-2 gap-3">
          <select
            value={form.format}
            onChange={(e) => setForm((p) => ({ ...p, format: e.target.value as TournamentFormat }))}
            className="min-h-[40px] rounded-2xl liquid-input px-3 py-2 text-xs"
          >
            <option value="1v1">1v1</option>
            <option value="2v2">2v2</option>
            <option value="Friendly">Friendly</option>
            <option value="Special Events">Special Events</option>
            <option value="Custom">Custom</option>
          </select>
          <select
            value={form.status}
            onChange={(e) => setForm((p) => ({ ...p, status: e.target.value as TournamentStatus }))}
            className="min-h-[40px] rounded-2xl liquid-input px-3 py-2 text-xs"
          >
            <option value="Upcoming">Upcoming</option>
            <option value="Registration Open">Registration Open</option>
            <option value="Registration Full">Registration Full</option>
            <option value="Ongoing">Ongoing</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {form.format === 'Custom' && (
          <input
            type="text"
            placeholder="Custom Format Label"
            value={form.custom_format_label}
            onChange={(e) => setForm((p) => ({ ...p, custom_format_label: e.target.value }))}
            className="w-full min-h-[40px] rounded-2xl liquid-input px-3.5 py-2 text-sm"
          />
        )}

        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">Entry Fee</label>
            <input
              type="number"
              min="0"
              value={form.entry_fee}
              onChange={(e) => setForm((p) => ({ ...p, entry_fee: e.target.value }))}
              className="w-full min-h-[38px] rounded-xl liquid-input px-3 py-1.5 text-xs font-mono"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">Prize Pool</label>
            <input
              type="text"
              value={form.prize_pool}
              onChange={(e) => setForm((p) => ({ ...p, prize_pool: e.target.value }))}
              className="w-full min-h-[38px] rounded-xl liquid-input px-3 py-1.5 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">Max Slots</label>
            <input
              type="number"
              min="2"
              value={form.max_slots}
              onChange={(e) => setForm((p) => ({ ...p, max_slots: e.target.value }))}
              className="w-full min-h-[38px] rounded-xl liquid-input px-3 py-1.5 text-xs font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">Reg. Deadline *</label>
            <input
              type="datetime-local"
              required
              value={form.registration_deadline}
              onChange={(e) => setForm((p) => ({ ...p, registration_deadline: e.target.value }))}
              className="w-full min-h-[38px] rounded-xl liquid-input px-2.5 py-1.5 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">Tournament Date *</label>
            <input
              type="datetime-local"
              required
              value={form.tournament_date}
              onChange={(e) => setForm((p) => ({ ...p, tournament_date: e.target.value }))}
              className="w-full min-h-[38px] rounded-xl liquid-input px-2.5 py-1.5 text-xs"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-[11px] text-slate-500">Poster Image URL or Upload</label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="https://... or upload"
              value={form.poster_url}
              onChange={(e) => setForm((p) => ({ ...p, poster_url: e.target.value }))}
              className="flex-1 min-w-0 min-h-[38px] rounded-xl liquid-input px-3 py-1.5 text-xs"
            />
            <label className="inline-flex items-center gap-1 rounded-xl liquid-btn-glass px-3 py-1.5 text-xs font-semibold cursor-pointer shrink-0">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploadingPoster ? '...' : 'Upload'}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handlePosterUpload(file);
                }}
              />
            </label>
          </div>
        </div>

        <textarea
          rows={2}
          placeholder="Match Schedule Notes"
          value={form.match_schedule}
          onChange={(e) => setForm((p) => ({ ...p, match_schedule: e.target.value }))}
          className="w-full rounded-2xl liquid-input px-3.5 py-2 text-xs"
        />

        <textarea
          rows={2}
          placeholder="Tournament Rules"
          value={form.rules}
          onChange={(e) => setForm((p) => ({ ...p, rules: e.target.value }))}
          className="w-full rounded-2xl liquid-input px-3.5 py-2 text-xs"
        />

        <div className="flex flex-wrap gap-4 text-xs">
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_published}
              onChange={(e) => setForm((p) => ({ ...p, is_published: e.target.checked }))}
            />
            <span>Published</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_featured}
              onChange={(e) => setForm((p) => ({ ...p, is_featured: e.target.checked }))}
            />
            <span>Featured</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={form.allow_player_result_submission}
              onChange={(e) =>
                setForm((p) => ({ ...p, allow_player_result_submission: e.target.checked }))
              }
            />
            <span>Player Result Upload</span>
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full min-h-[44px] rounded-2xl liquid-btn-primary py-2.5 text-sm font-semibold text-white cursor-pointer"
        >
          {saving ? 'Saving...' : form.id ? 'Update Tournament' : 'Create Tournament'}
        </button>
      </form>

      <div className="xl:col-span-7 space-y-3">
        <h2 className="text-base font-display font-bold text-slate-950 dark:text-white">
          All Tournaments ({tournaments.length})
        </h2>
        <div className="space-y-3">
          {tournaments.map((t) => (
            <div
              key={t.id}
              className="liquid-glass flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl p-4"
            >
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {t.name}{' '}
                  {t.is_featured && (
                    <span className="text-[11px] font-medium text-[#8B5CF6]">· Featured</span>
                  )}
                  {!t.is_published && (
                    <span className="text-[11px] font-medium text-amber-500">· Draft</span>
                  )}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.format} · {t.status} · Slots: {t.confirmed_slots}/{t.max_slots} · Fee:{' '}
                  {t.entry_fee}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => editTournament(t)}
                  className="rounded-xl liquid-btn-glass px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(t.id)}
                  aria-label={`Delete ${t.name}`}
                  className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2 text-rose-500 hover:bg-rose-500/20 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
