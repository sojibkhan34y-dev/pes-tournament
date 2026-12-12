import React, { useEffect, useState } from 'react';
import { supabase } from '@/src/lib/supabase';
import { useSite } from '@/src/contexts/SiteContext';

export function AdminSettingsTab() {
  const { website, refreshSiteSettings } = useSite();
  const [form, setForm] = useState(website);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    setForm(website);
  }, [website]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setSaving(true);
    setFeedback(null);
    const { error } = await supabase
      .from('website_settings')
      .upsert({ ...form, id: 1 }, { onConflict: 'id' });
    setSaving(false);
    if (error) {
      setFeedback(`Error: ${error.message}`);
    } else {
      await refreshSiteSettings();
      setFeedback('Website settings saved.');
    }
  };

  return (
    <form onSubmit={handleSave} className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-display font-bold text-slate-950 dark:text-white">
          Website Settings
        </h2>
        <button
          type="submit"
          disabled={saving}
          className="min-h-[40px] rounded-2xl liquid-btn-primary px-5 py-2 text-xs font-semibold text-white cursor-pointer"
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      {feedback && (
        <p
          className={`rounded-2xl px-4 py-2.5 text-xs ${
            feedback.startsWith('Error')
              ? 'bg-rose-500/10 text-rose-500'
              : 'bg-emerald-500/10 text-emerald-500'
          }`}
        >
          {feedback}
        </p>
      )}

      <div className="liquid-glass rounded-3xl p-6 space-y-4 text-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Website Name
            </label>
            <input
              type="text"
              value={form.website_name}
              onChange={(e) => setForm((p) => ({ ...p, website_name: e.target.value }))}
              className="w-full min-h-[40px] rounded-2xl liquid-input px-3.5 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Organizer Brand Name
            </label>
            <input
              type="text"
              value={form.organizer_name}
              onChange={(e) => setForm((p) => ({ ...p, organizer_name: e.target.value }))}
              className="w-full min-h-[40px] rounded-2xl liquid-input px-3.5 py-2"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
            Website Description
          </label>
          <textarea
            rows={2}
            value={form.website_description}
            onChange={(e) => setForm((p) => ({ ...p, website_description: e.target.value }))}
            className="w-full rounded-2xl liquid-input px-3.5 py-2"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Contact Email
            </label>
            <input
              type="email"
              value={form.contact_email}
              onChange={(e) => setForm((p) => ({ ...p, contact_email: e.target.value }))}
              className="w-full min-h-[40px] rounded-2xl liquid-input px-3.5 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Support Phone
            </label>
            <input
              type="text"
              value={form.support_phone}
              onChange={(e) => setForm((p) => ({ ...p, support_phone: e.target.value }))}
              className="w-full min-h-[40px] rounded-2xl liquid-input px-3.5 py-2 font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Default Currency
            </label>
            <input
              type="text"
              value={form.default_currency}
              onChange={(e) => setForm((p) => ({ ...p, default_currency: e.target.value }))}
              className="w-full min-h-[40px] rounded-2xl liquid-input px-3.5 py-2 font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-xs">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.allow_registrations}
              onChange={(e) => setForm((p) => ({ ...p, allow_registrations: e.target.checked }))}
            />
            <span>Allow Tournament Registrations</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.require_efootball_id}
              onChange={(e) => setForm((p) => ({ ...p, require_efootball_id: e.target.checked }))}
            />
            <span>Require eFootball User ID</span>
          </label>
          <label className="inline-flex items-center gap-2 text-rose-500 font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={form.maintenance_mode}
              onChange={(e) => setForm((p) => ({ ...p, maintenance_mode: e.target.checked }))}
            />
            <span>Enable Maintenance Mode</span>
          </label>
        </div>
      </div>
    </form>
  );
}
