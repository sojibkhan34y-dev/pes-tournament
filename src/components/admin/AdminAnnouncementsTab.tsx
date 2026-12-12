import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { supabase } from '@/src/lib/supabase';
import type { Announcement } from '@/src/types/database';

interface AdminAnnouncementsTabProps {
  announcements: Announcement[];
  currentUserId: string;
  onRefresh: () => Promise<void>;
}

export function AdminAnnouncementsTab({
  announcements,
  currentUserId,
  onRefresh,
}: AdminAnnouncementsTabProps) {
  const [form, setForm] = useState({
    id: '',
    title: '',
    body: '',
    priority: 'normal' as Announcement['priority'],
    is_published: true,
  });
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setFeedback(null);
    const payload = {
      title: form.title.trim(),
      body: form.body.trim(),
      priority: form.priority,
      is_published: form.is_published,
      created_by: currentUserId,
    };

    const { error } = form.id
      ? await supabase.from('announcements').update(payload).eq('id', form.id)
      : await supabase.from('announcements').insert(payload);

    if (error) {
      setFeedback(`Error: ${error.message}`);
    } else {
      setFeedback(form.id ? 'Announcement updated.' : 'Announcement published.');
      setForm({ id: '', title: '', body: '', priority: 'normal', is_published: true });
      await onRefresh();
    }
  };

  const handleDelete = async (id: string) => {
    if (!supabase) return;
    const { error } = await supabase.from('announcements').delete().eq('id', id);
    if (!error) await onRefresh();
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      <form
        onSubmit={handleSave}
        className="xl:col-span-5 liquid-glass rounded-3xl p-5 space-y-3.5 h-fit"
      >
        <h2 className="text-base font-display font-bold text-slate-950 dark:text-white">
          {form.id ? 'Edit Announcement' : 'Create Announcement'}
        </h2>
        {feedback && <p className="text-xs text-[#3B82F6]">{feedback}</p>}
        <input
          type="text"
          required
          placeholder="Announcement Title"
          value={form.title}
          onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
          className="w-full min-h-[40px] rounded-2xl liquid-input px-3.5 py-2 text-sm"
        />
        <textarea
          rows={4}
          required
          placeholder="Message..."
          value={form.body}
          onChange={(e) => setForm((p) => ({ ...p, body: e.target.value }))}
          className="w-full rounded-2xl liquid-input px-3.5 py-2 text-sm"
        />
        <div className="flex items-center justify-between gap-3 text-xs">
          <select
            value={form.priority}
            onChange={(e) =>
              setForm((p) => ({ ...p, priority: e.target.value as Announcement['priority'] }))
            }
            className="min-h-[38px] rounded-xl liquid-input px-3 py-2"
          >
            <option value="normal">Normal</option>
            <option value="important">Important</option>
            <option value="urgent">Urgent</option>
          </select>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_published}
              onChange={(e) => setForm((p) => ({ ...p, is_published: e.target.checked }))}
            />
            <span>Published</span>
          </label>
        </div>
        <button
          type="submit"
          className="w-full min-h-[44px] rounded-2xl liquid-btn-primary py-2.5 text-sm font-semibold text-white cursor-pointer"
        >
          {form.id ? 'Update Announcement' : 'Publish Announcement'}
        </button>
      </form>

      <div className="xl:col-span-7 space-y-3">
        <h2 className="text-base font-display font-bold text-slate-950 dark:text-white">
          Announcements ({announcements.length})
        </h2>
        {announcements.map((a) => (
          <div
            key={a.id}
            className="liquid-glass flex items-start justify-between gap-3 rounded-2xl p-4 text-xs"
          >
            <div className="space-y-1 min-w-0">
              <p className="font-bold text-sm text-slate-900 dark:text-white">
                {a.title}{' '}
                <span className="text-[11px] font-medium text-[#8B5CF6] capitalize">
                  · {a.priority} {!a.is_published ? '· Draft' : ''}
                </span>
              </p>
              <p className="text-slate-600 dark:text-slate-300">{a.body}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  setForm({
                    id: a.id,
                    title: a.title,
                    body: a.body,
                    priority: a.priority,
                    is_published: a.is_published,
                  })
                }
                className="rounded-xl liquid-btn-glass px-3.5 py-1.5 font-semibold cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(a.id)}
                className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2 text-rose-500 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
