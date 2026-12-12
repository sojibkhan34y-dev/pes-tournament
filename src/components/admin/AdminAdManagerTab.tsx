import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Code2,
  Eye,
  Monitor,
  Pause,
  Pencil,
  Play,
  Plus,
  Search,
  ShieldCheck,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import { supabase } from '@/src/lib/supabase';
import { useAuth } from '@/src/contexts/AuthContext';
import { useAds } from '@/src/contexts/AdsContext';
import { SupabaseNotice } from '@/src/components/SupabaseNotice';
import { SandboxedAdFrame } from '@/src/components/SandboxedAdFrame';
import { AdCampaign3D } from '@/src/components/Icons3D';
import {
  AD_PLACEMENTS,
  getPlacementMeta,
  inspectAdCode,
  isAdCurrentlyScheduled,
  validateAdInput,
} from '@/src/lib/adSecurity';
import type { AdDeviceTarget, AdPlacement, Advertisement } from '@/src/types/database';

interface AdminAdManagerTabProps {
  currentUserId: string;
  onRefresh: () => Promise<void>;
}

interface AdFormState {
  id: string;
  name: string;
  provider_name: string;
  placement: AdPlacement;
  device_target: AdDeviceTarget;
  ad_code: string;
  is_active: boolean;
  start_date: string;
  end_date: string;
}

const INITIAL_FORM: AdFormState = {
  id: '',
  name: '',
  provider_name: '',
  placement: 'homepage_top_banner',
  device_target: 'both',
  ad_code: '',
  is_active: true,
  start_date: '',
  end_date: '',
};

function toLocalDateTimeInput(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function getCampaignStatus(ad: Advertisement): {
  label: 'Live' | 'Paused' | 'Scheduled' | 'Expired';
  classes: string;
} {
  if (!ad.is_active) {
    return {
      label: 'Paused',
      classes: 'border-slate-400/30 bg-slate-500/10 text-slate-500 dark:text-slate-300',
    };
  }
  const now = Date.now();
  if (ad.start_date && new Date(ad.start_date).getTime() > now) {
    return {
      label: 'Scheduled',
      classes: 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-300',
    };
  }
  if (ad.end_date && new Date(ad.end_date).getTime() < now) {
    return {
      label: 'Expired',
      classes: 'border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300',
    };
  }
  return {
    label: 'Live',
    classes: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300',
  };
}

export function AdminAdManagerTab({ currentUserId, onRefresh }: AdminAdManagerTabProps) {
  const { isAdmin } = useAuth();
  const { refreshAds } = useAds();

  const [campaigns, setCampaigns] = useState<Advertisement[]>([]);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [schemaMissing, setSchemaMissing] = useState(false);

  const [form, setForm] = useState<AdFormState>(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [search, setSearch] = useState('');
  const [placementFilter, setPlacementFilter] = useState<'all' | AdPlacement>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'paused'>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [previewAd, setPreviewAd] = useState<Advertisement | null>(null);
  const [previewSandboxScripts, setPreviewSandboxScripts] = useState(false);

  const loadCampaigns = useCallback(async () => {
    if (!supabase) {
      setCampaigns([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const { data, error } = await supabase
      .from('advertisements')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      if (
        error.code === '42P01' ||
        error.message.toLowerCase().includes('advertisements')
      ) {
        setSchemaMissing(true);
      }
      setCampaigns([]);
    } else {
      setSchemaMissing(false);
      setCampaigns((data as Advertisement[]) || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadCampaigns();
  }, [loadCampaigns]);

  const codeInspection = useMemo(() => inspectAdCode(form.ad_code), [form.ad_code]);
  const selectedPlacementMeta = useMemo(
    () => getPlacementMeta(form.placement),
    [form.placement]
  );

  const metrics = useMemo(() => {
    const nowMs = Date.now();
    const live = campaigns.filter((c) => isAdCurrentlyScheduled(c, nowMs)).length;
    const paused = campaigns.filter((c) => !c.is_active).length;
    const scheduled = campaigns.filter(
      (c) => c.is_active && c.start_date && new Date(c.start_date).getTime() > nowMs
    ).length;
    return { total: campaigns.length, live, paused, scheduled };
  }, [campaigns]);

  const filteredCampaigns = useMemo(() => {
    const q = search.trim().toLowerCase();
    return campaigns.filter((c) => {
      const matchesSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.provider_name.toLowerCase().includes(q) ||
        getPlacementMeta(c.placement).label.toLowerCase().includes(q);
      const matchesPlacement = placementFilter === 'all' || c.placement === placementFilter;
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && c.is_active) ||
        (statusFilter === 'paused' && !c.is_active);
      return matchesSearch && matchesPlacement && matchesStatus;
    });
  }, [campaigns, search, placementFilter, statusFilter]);

  const logAdminAction = async (
    action: string,
    entityId: string | null,
    details: Record<string, unknown>
  ) => {
    if (!supabase) return;
    await supabase.from('audit_logs').insert({
      actor_id: currentUserId,
      action,
      entity_type: 'advertisement',
      entity_id: entityId,
      details,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !isAdmin) return;
    setFeedback(null);

    const startIso = form.start_date ? new Date(form.start_date).toISOString() : null;
    const endIso = form.end_date ? new Date(form.end_date).toISOString() : null;

    const validationError = validateAdInput({
      name: form.name,
      provider_name: form.provider_name,
      ad_code: form.ad_code,
      placement: form.placement,
      device_target: form.device_target,
      start_date: startIso,
      end_date: endIso,
    });

    if (validationError) {
      setFeedback({ type: 'error', text: validationError });
      return;
    }

    setSaving(true);

    const payload = {
      name: form.name.trim(),
      provider_name: form.provider_name.trim(),
      placement: form.placement,
      device_target: form.device_target,
      ad_code: form.ad_code.trim(),
      is_active: form.is_active,
      start_date: startIso,
      end_date: endIso,
      created_by: currentUserId,
    };

    const result = form.id
      ? await supabase
          .from('advertisements')
          .update(payload)
          .eq('id', form.id)
          .select('id')
          .maybeSingle()
      : await supabase.from('advertisements').insert(payload).select('id').maybeSingle();

    setSaving(false);

    if (result.error) {
      setFeedback({ type: 'error', text: result.error.message });
      return;
    }

    await logAdminAction(form.id ? 'update_ad_campaign' : 'create_ad_campaign', result.data?.id ?? form.id ?? null, {
      name: payload.name,
      placement: payload.placement,
      device_target: payload.device_target,
      is_active: payload.is_active,
    });

    setFeedback({
      type: 'success',
      text: form.id
        ? 'Advertisement campaign updated and synced.'
        : 'Advertisement campaign created.',
    });
    setForm(INITIAL_FORM);
    await Promise.all([loadCampaigns(), refreshAds(), onRefresh()]);
  };

  const handleToggleActive = async (ad: Advertisement) => {
    if (!supabase || !isAdmin) return;
    setFeedback(null);
    const nextState = !ad.is_active;

    const { error } = await supabase
      .from('advertisements')
      .update({ is_active: nextState })
      .eq('id', ad.id);

    if (error) {
      setFeedback({ type: 'error', text: error.message });
      return;
    }

    await logAdminAction(nextState ? 'resume_ad_campaign' : 'pause_ad_campaign', ad.id, {
      name: ad.name,
      placement: ad.placement,
    });

    await Promise.all([loadCampaigns(), refreshAds(), onRefresh()]);
  };

  const handleDelete = async (ad: Advertisement) => {
    if (!supabase || !isAdmin) return;
    setFeedback(null);

    const { error } = await supabase.from('advertisements').delete().eq('id', ad.id);
    if (error) {
      setFeedback({ type: 'error', text: error.message });
      return;
    }

    setConfirmDeleteId(null);
    if (form.id === ad.id) setForm(INITIAL_FORM);
    if (previewAd?.id === ad.id) setPreviewAd(null);

    await logAdminAction('delete_ad_campaign', ad.id, {
      name: ad.name,
      placement: ad.placement,
    });

    setFeedback({ type: 'success', text: `Deleted campaign "${ad.name}".` });
    await Promise.all([loadCampaigns(), refreshAds(), onRefresh()]);
  };

  const startEdit = (ad: Advertisement) => {
    setFeedback(null);
    setForm({
      id: ad.id,
      name: ad.name,
      provider_name: ad.provider_name || '',
      placement: ad.placement,
      device_target: ad.device_target,
      ad_code: ad.ad_code,
      is_active: ad.is_active,
      start_date: toLocalDateTimeInput(ad.start_date),
      end_date: toLocalDateTimeInput(ad.end_date),
    });
  };

  const openPreview = (ad: Advertisement) => {
    setPreviewSandboxScripts(false);
    setPreviewAd(ad);
  };

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Header & Security Notice */}
      <div className="liquid-glass rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl liquid-glass-subtle shrink-0">
            <AdCampaign3D className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-display font-bold text-slate-950 dark:text-white">
              Ad Manager (External Ad Code Integration)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Manage third-party HTML, JavaScript, and iframe campaigns across 10 responsive placements.
            </p>
          </div>
        </div>
        <div className="inline-flex items-center gap-2 rounded-2xl liquid-glass-subtle px-3.5 py-2 text-[11px] font-medium text-emerald-600 dark:text-emerald-300 shrink-0">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>Isolated Opaque-Origin Sandboxing Active</span>
        </div>
      </div>

      <SupabaseNotice context="ad campaign management" compact />

      {schemaMissing && (
        <div className="rounded-3xl border border-amber-500/35 bg-amber-500/10 p-5 text-xs text-amber-800 dark:text-amber-200 space-y-1.5">
          <p className="font-semibold">Database table &ldquo;advertisements&rdquo; not found</p>
          <p>
            Run the SQL migration file <code className="font-mono">supabase/migrations/004_advertisements.sql</code> in your Supabase SQL Editor to enable persistent ad campaigns and Row Level Security policies.
          </p>
        </div>
      )}

      {/* Campaign KPI Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="liquid-glass rounded-2xl p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Total Campaigns</p>
          <p className="mt-1 text-2xl font-display font-bold font-mono tabular-nums text-slate-950 dark:text-white">
            {metrics.total}
          </p>
        </div>
        <div className="liquid-glass rounded-2xl p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Live Active</p>
          <p className="mt-1 text-2xl font-display font-bold font-mono tabular-nums text-emerald-500">
            {metrics.live}
          </p>
        </div>
        <div className="liquid-glass rounded-2xl p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Paused</p>
          <p className="mt-1 text-2xl font-display font-bold font-mono tabular-nums text-slate-500 dark:text-slate-300">
            {metrics.paused}
          </p>
        </div>
        <div className="liquid-glass rounded-2xl p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Scheduled</p>
          <p className="mt-1 text-2xl font-display font-bold font-mono tabular-nums text-amber-500">
            {metrics.scheduled}
          </p>
        </div>
      </div>

      {/* Main Split: Campaign Editor + Campaign Inventory */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Form Editor */}
        <form
          onSubmit={handleSave}
          className="xl:col-span-5 liquid-glass rounded-3xl p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-display font-bold text-slate-950 dark:text-white flex items-center gap-2">
              <Plus className="h-4 w-4 text-[#8B5CF6]" />
              <span>{form.id ? 'Edit Ad Campaign' : 'Add New Advertisement'}</span>
            </h3>
            {form.id && (
              <button
                type="button"
                onClick={() => {
                  setForm(INITIAL_FORM);
                  setFeedback(null);
                }}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                Cancel edit
              </button>
            )}
          </div>

          {feedback && (
            <p
              className={`rounded-2xl px-3.5 py-2.5 text-xs ${
                feedback.type === 'error'
                  ? 'border border-rose-500/30 bg-rose-500/10 text-rose-500'
                  : 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300'
              }`}
            >
              {feedback.text}
            </p>
          )}

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Campaign Name *
              </label>
              <input
                type="text"
                required
                maxLength={120}
                placeholder="e.g. Homepage Header Sponsor"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full min-h-[40px] rounded-2xl liquid-input px-3.5 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Ad Network / Provider Name
              </label>
              <input
                type="text"
                maxLength={80}
                placeholder="e.g. Google AdSense, Adsterra, Direct Partner"
                value={form.provider_name}
                onChange={(e) => setForm((p) => ({ ...p, provider_name: e.target.value }))}
                className="w-full min-h-[40px] rounded-2xl liquid-input px-3.5 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Placement Location *
              </label>
              <select
                value={form.placement}
                onChange={(e) =>
                  setForm((p) => ({ ...p, placement: e.target.value as AdPlacement }))
                }
                className="w-full min-h-[40px] rounded-2xl liquid-input px-3.5 py-2 text-sm text-slate-900 dark:text-white"
              >
                {AD_PLACEMENTS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                {selectedPlacementMeta.description}{' '}
                <span className="font-mono text-[#8B5CF6]">{selectedPlacementMeta.sizeHint}</span>
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Device Targeting
                </label>
                <select
                  value={form.device_target}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, device_target: e.target.value as AdDeviceTarget }))
                  }
                  className="w-full min-h-[40px] rounded-2xl liquid-input px-3.5 py-2 text-xs text-slate-900 dark:text-white"
                >
                  <option value="both">Both Desktop & Mobile</option>
                  <option value="desktop">Desktop / Tablet Only</option>
                  <option value="mobile">Mobile Only</option>
                </select>
              </div>

              <div className="flex items-end pb-2">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.checked }))}
                    className="h-4 w-4 rounded accent-[#8B5CF6]"
                  />
                  <span>Enable Campaign</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Start Date (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={form.start_date}
                  onChange={(e) => setForm((p) => ({ ...p, start_date: e.target.value }))}
                  className="w-full min-h-[40px] rounded-2xl liquid-input px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  End Date (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={form.end_date}
                  onChange={(e) => setForm((p) => ({ ...p, end_date: e.target.value }))}
                  className="w-full min-h-[40px] rounded-2xl liquid-input px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Code2 className="h-3.5 w-3.5 text-[#8B5CF6]" />
                  <span>External Ad Code (HTML / JS / iframe) *</span>
                </label>
                <span className="text-[10px] font-mono text-slate-400">
                  {form.ad_code.length}/20000
                </span>
              </div>
              <textarea
                rows={7}
                required
                spellCheck={false}
                placeholder={'<!-- Paste provider HTML, <script>, or <iframe> code here -->'}
                value={form.ad_code}
                onChange={(e) => setForm((p) => ({ ...p, ad_code: e.target.value }))}
                className="w-full rounded-2xl liquid-input px-3.5 py-2.5 font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100"
              />
              {/* Inert static inspection badges (zero execution inside Admin DOM) */}
              {form.ad_code.trim().length > 0 && (
                <div className="mt-2 rounded-2xl liquid-glass-subtle p-2.5 text-[11px] space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-slate-600 dark:text-slate-300">
                    <span className="font-mono">Scripts: {codeInspection.scripts}</span>
                    <span>·</span>
                    <span className="font-mono">Iframes: {codeInspection.iframes}</span>
                    <span>·</span>
                    <span className="font-mono">Links: {codeInspection.links}</span>
                    <span>·</span>
                    <span className="font-mono">Images: {codeInspection.images}</span>
                  </div>
                  {codeInspection.hosts.length > 0 && (
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                      Detected external hosts:{' '}
                      <span className="font-mono">{codeInspection.hosts.join(', ')}</span>
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving || !supabase}
            className="w-full min-h-[44px] rounded-2xl liquid-btn-primary disabled:opacity-50 py-2.5 text-sm font-semibold text-white cursor-pointer"
          >
            {saving ? 'Saving Campaign...' : form.id ? 'Update Campaign' : 'Save Ad Campaign'}
          </button>
        </form>

        {/* Campaign List */}
        <div className="xl:col-span-7 space-y-4">
          <div className="liquid-glass rounded-3xl p-4 flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search campaigns or providers..."
                className="w-full min-h-[38px] rounded-xl liquid-input pl-9 pr-3 py-1.5 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <select
              value={placementFilter}
              onChange={(e) => setPlacementFilter(e.target.value as 'all' | AdPlacement)}
              aria-label="Filter by placement"
              className="min-h-[38px] rounded-xl liquid-input px-3 py-1.5 text-xs text-slate-800 dark:text-slate-100"
            >
              <option value="all">All Placements</option>
              {AD_PLACEMENTS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'paused')}
              aria-label="Filter by status"
              className="min-h-[38px] rounded-xl liquid-input px-3 py-1.5 text-xs text-slate-800 dark:text-slate-100"
            >
              <option value="all">All Statuses</option>
              <option value="active">Enabled</option>
              <option value="paused">Paused</option>
            </select>
          </div>

          {loading ? (
            <div className="h-48 animate-pulse rounded-3xl liquid-glass" />
          ) : filteredCampaigns.length > 0 ? (
            <div className="space-y-3">
              {filteredCampaigns.map((ad) => {
                const status = getCampaignStatus(ad);
                const placementMeta = getPlacementMeta(ad.placement);

                return (
                  <div
                    key={ad.id}
                    className="liquid-glass rounded-2xl p-4 sm:p-5 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-sm font-bold text-slate-950 dark:text-white truncate">
                            {ad.name}
                          </h4>
                          <span
                            className={`rounded-lg border px-2 py-0.5 text-[10px] font-semibold uppercase ${status.classes}`}
                          >
                            {status.label}
                          </span>
                          {ad.provider_name && (
                            <span className="rounded-lg liquid-glass-subtle px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:text-slate-300">
                              {ad.provider_name}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-medium text-[#8B5CF6]">
                            {placementMeta.label}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            {ad.device_target === 'mobile' ? (
                              <>
                                <Smartphone className="h-3.5 w-3.5" />
                                <span>Mobile only</span>
                              </>
                            ) : ad.device_target === 'desktop' ? (
                              <>
                                <Monitor className="h-3.5 w-3.5" />
                                <span>Desktop only</span>
                              </>
                            ) : (
                              <>
                                <Monitor className="h-3.5 w-3.5" />
                                <span>Mobile &amp; Desktop</span>
                              </>
                            )}
                          </span>
                        </div>

                        {(ad.start_date || ad.end_date) && (
                          <p className="text-[11px] font-mono text-slate-400">
                            Schedule:{' '}
                            {ad.start_date ? new Date(ad.start_date).toLocaleString() : 'Now'} →{' '}
                            {ad.end_date ? new Date(ad.end_date).toLocaleString() : 'Ongoing'}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => openPreview(ad)}
                          title="Safe preview"
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl liquid-btn-glass px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Preview</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleActive(ad)}
                          title={ad.is_active ? 'Pause campaign' : 'Resume campaign'}
                          className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                            ad.is_active
                              ? 'border border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-300'
                              : 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300'
                          }`}
                        >
                          {ad.is_active ? (
                            <>
                              <Pause className="h-3.5 w-3.5" />
                              <span>Pause</span>
                            </>
                          ) : (
                            <>
                              <Play className="h-3.5 w-3.5" />
                              <span>Resume</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => startEdit(ad)}
                          title="Edit campaign"
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl liquid-btn-glass px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>

                        {confirmDeleteId === ad.id ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDelete(ad)}
                              className="min-h-[34px] rounded-xl bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="min-h-[34px] rounded-xl liquid-btn-glass px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(ad.id)}
                            aria-label={`Delete ${ad.name}`}
                            className="inline-flex min-h-[34px] items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/10 p-2 text-rose-500 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="liquid-glass rounded-3xl p-10 text-center space-y-2.5">
              <AdCampaign3D className="mx-auto h-10 w-10" />
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {campaigns.length === 0
                  ? 'No Advertisement Campaigns Configured'
                  : 'No Campaigns Match Your Filter'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                {campaigns.length === 0
                  ? 'Paste external ad network code in the editor to publish your first campaign.'
                  : 'Adjust your search query or placement filter to view campaigns.'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Safe Isolated Preview Modal */}
      {previewAd && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Preview ${previewAd.name}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-md p-4"
        >
          <div className="liquid-glass-elevated w-full max-w-2xl rounded-3xl p-5 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8B5CF6]">
                  Safe Sandboxed Ad Preview
                </p>
                <h3 className="text-lg font-display font-bold text-slate-950 dark:text-white">
                  {previewAd.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {getPlacementMeta(previewAd.placement).label}
                  {previewAd.provider_name ? ` · ${previewAd.provider_name}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewAd(null)}
                aria-label="Close preview"
                className="rounded-xl liquid-btn-glass p-2 text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl liquid-glass-subtle p-3 text-xs">
              <div className="space-y-0.5">
                <p className="font-semibold text-slate-900 dark:text-white">
                  {previewSandboxScripts
                    ? 'Isolated Sandbox Mode (Scripts Only)'
                    : 'Static Inspect Mode (Scripts Blocked)'}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Runs in an opaque origin without access to Admin cookies, tokens, or session storage.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewSandboxScripts((prev) => !prev)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                  previewSandboxScripts
                    ? 'liquid-btn-primary text-white'
                    : 'liquid-btn-glass text-slate-800 dark:text-slate-100'
                }`}
              >
                {previewSandboxScripts ? 'Switch to Static Mode' : 'Test Sandbox Scripts'}
              </button>
            </div>

            <div className="rounded-2xl liquid-glass-subtle p-3">
              <SandboxedAdFrame
                adCode={previewAd.ad_code}
                title={`Admin Preview: ${previewAd.name}`}
                mode={previewSandboxScripts ? 'sandbox-preview' : 'static-preview'}
                heightClass={getPlacementMeta(previewAd.placement).containerHeightClass}
              />
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Stored Ad Code (Read-Only)
              </p>
              <pre className="max-h-44 overflow-auto rounded-2xl liquid-input p-3.5 font-mono text-[11px] leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-all">
                {previewAd.ad_code}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
