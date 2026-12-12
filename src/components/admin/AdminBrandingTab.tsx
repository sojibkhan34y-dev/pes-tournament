import React, { useEffect, useState } from 'react';
import { Upload } from 'lucide-react';
import {
  isRealAssetUrl,
  supabase,
  uploadImageToBucket,
  validateImageUpload,
} from '@/src/lib/supabase';
import { useSite } from '@/src/contexts/SiteContext';

export function AdminBrandingTab() {
  const { branding, refreshSiteSettings } = useSite();
  const [form, setForm] = useState(branding);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    setForm(branding);
  }, [branding]);

  const handleUpload = async (
    field: 'logo_url' | 'favicon_url' | 'hero_banner_url',
    file: File
  ) => {
    const err = validateImageUpload(file);
    if (err) {
      setFeedback(`Error: ${err}`);
      return;
    }
    setUploadingField(field);
    setFeedback(null);
    try {
      const url = await uploadImageToBucket('branding', field, file);
      setForm((prev) => ({ ...prev, [field]: url }));
      setFeedback('Asset uploaded. Click Save Branding to publish.');
    } catch (e) {
      setFeedback(e instanceof Error ? `Error: ${e.message}` : 'Upload failed.');
    } finally {
      setUploadingField(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setSaving(true);
    setFeedback(null);
    const { error } = await supabase
      .from('branding_settings')
      .upsert({ ...form, id: 1 }, { onConflict: 'id' });
    setSaving(false);
    if (error) {
      setFeedback(`Error: ${error.message}`);
    } else {
      await refreshSiteSettings();
      setFeedback('Branding & homepage layout saved.');
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-display font-bold text-slate-950 dark:text-white">
          Website Branding & Homepage CMS
        </h2>
        <button
          type="submit"
          disabled={saving}
          className="min-h-[40px] rounded-2xl liquid-btn-primary px-5 py-2 text-xs font-semibold text-white cursor-pointer"
        >
          {saving ? 'Saving...' : 'Save Branding'}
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(
          [
            { key: 'logo_url', label: 'Official Logo' },
            { key: 'favicon_url', label: 'Favicon' },
            { key: 'hero_banner_url', label: 'Hero Banner' },
          ] as const
        ).map((asset) => {
          const previewUrl =
            asset.key === 'hero_banner_url'
              ? isRealAssetUrl(form[asset.key])
              : form[asset.key];
          return (
            <div key={asset.key} className="liquid-glass rounded-3xl p-4 space-y-3">
              <p className="text-xs font-semibold text-slate-900 dark:text-white">{asset.label}</p>
              <div className="h-24 rounded-2xl liquid-glass-subtle flex items-center justify-center overflow-hidden p-2">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt={asset.label}
                    referrerPolicy="no-referrer"
                    className="max-h-full max-w-full object-contain"
                  />
                ) : (
                  <span className="text-[11px] text-slate-400">No banner uploaded</span>
                )}
              </div>
              <input
                type="text"
                value={form[asset.key]}
                onChange={(e) => setForm((p) => ({ ...p, [asset.key]: e.target.value }))}
                placeholder="https://..."
                className="w-full min-h-[34px] rounded-xl liquid-input px-2.5 py-1.5 text-[11px]"
              />
              <label className="flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl liquid-btn-glass py-1.5 text-xs font-semibold cursor-pointer">
                <Upload className="h-3.5 w-3.5" />
                <span>{uploadingField === asset.key ? 'Uploading...' : 'Replace Asset'}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleUpload(asset.key, file);
                  }}
                />
              </label>
            </div>
          );
        })}
      </div>

      <div className="liquid-glass rounded-3xl p-6 space-y-4">
        <h3 className="text-sm font-bold text-slate-950 dark:text-white">Hero & Footer Copy</h3>
        <input
          type="text"
          placeholder="Homepage Headline"
          value={form.hero_headline}
          onChange={(e) => setForm((p) => ({ ...p, hero_headline: e.target.value }))}
          className="w-full min-h-[42px] rounded-2xl liquid-input px-3.5 py-2 text-sm"
        />
        <textarea
          rows={2}
          placeholder="Homepage Description"
          value={form.hero_description}
          onChange={(e) => setForm((p) => ({ ...p, hero_description: e.target.value }))}
          className="w-full rounded-2xl liquid-input px-3.5 py-2 text-sm"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            placeholder="Primary Button Text"
            value={form.hero_primary_cta}
            onChange={(e) => setForm((p) => ({ ...p, hero_primary_cta: e.target.value }))}
            className="min-h-[42px] rounded-2xl liquid-input px-3.5 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Secondary Button Text"
            value={form.hero_secondary_cta}
            onChange={(e) => setForm((p) => ({ ...p, hero_secondary_cta: e.target.value }))}
            className="min-h-[42px] rounded-2xl liquid-input px-3.5 py-2 text-sm"
          />
        </div>
        <textarea
          rows={2}
          placeholder="Footer Description"
          value={form.footer_text}
          onChange={(e) => setForm((p) => ({ ...p, footer_text: e.target.value }))}
          className="w-full rounded-2xl liquid-input px-3.5 py-2 text-sm"
        />
        <input
          type="text"
          placeholder="Copyright Text"
          value={form.copyright_text}
          onChange={(e) => setForm((p) => ({ ...p, copyright_text: e.target.value }))}
          className="w-full min-h-[42px] rounded-2xl liquid-input px-3.5 py-2 text-sm"
        />
      </div>

      <div className="liquid-glass rounded-3xl p-6 space-y-4">
        <h3 className="text-sm font-bold text-slate-950 dark:text-white">Social Media Links</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <input
            type="url"
            placeholder="Facebook URL"
            value={form.social_facebook || ''}
            onChange={(e) => setForm((p) => ({ ...p, social_facebook: e.target.value }))}
            className="min-h-[40px] rounded-2xl liquid-input px-3.5 py-2"
          />
          <input
            type="url"
            placeholder="YouTube URL"
            value={form.social_youtube || ''}
            onChange={(e) => setForm((p) => ({ ...p, social_youtube: e.target.value }))}
            className="min-h-[40px] rounded-2xl liquid-input px-3.5 py-2"
          />
          <input
            type="url"
            placeholder="Discord Invite URL"
            value={form.social_discord || ''}
            onChange={(e) => setForm((p) => ({ ...p, social_discord: e.target.value }))}
            className="min-h-[40px] rounded-2xl liquid-input px-3.5 py-2"
          />
          <input
            type="url"
            placeholder="Telegram URL"
            value={form.social_telegram || ''}
            onChange={(e) => setForm((p) => ({ ...p, social_telegram: e.target.value }))}
            className="min-h-[40px] rounded-2xl liquid-input px-3.5 py-2"
          />
        </div>
      </div>

      <div className="liquid-glass rounded-3xl p-6 space-y-3">
        <h3 className="text-sm font-bold text-slate-950 dark:text-white">
          Homepage Section Visibility
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
          {(
            [
              { key: 'show_featured_section', label: 'Featured Tournament' },
              { key: 'show_upcoming_section', label: 'Upcoming Tournaments' },
              { key: 'show_live_matches_section', label: 'Live Matches' },
              { key: 'show_recent_results_section', label: 'Recent Results' },
              { key: 'show_leaderboard_section', label: 'Leaderboard Preview' },
              { key: 'show_announcements_section', label: 'Announcements' },
            ] as const
          ).map((sec) => (
            <label key={sec.key} className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form[sec.key]}
                onChange={(e) => setForm((p) => ({ ...p, [sec.key]: e.target.checked }))}
              />
              <span>{sec.label}</span>
            </label>
          ))}
        </div>
      </div>
    </form>
  );
}
