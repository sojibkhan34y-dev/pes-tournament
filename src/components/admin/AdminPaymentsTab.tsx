import React, { useState } from 'react';
import { Check, ExternalLink, X } from 'lucide-react';
import { sanitizeExternalUrl, supabase } from '@/src/lib/supabase';
import type { Payment, PaymentMethod, TournamentRegistration } from '@/src/types/database';

interface AdminPaymentsTabProps {
  payments: Payment[];
  registrations: TournamentRegistration[];
  paymentMethods: PaymentMethod[];
  onRefresh: () => Promise<void>;
}

export function AdminPaymentsTab({
  payments,
  registrations,
  paymentMethods,
  onRefresh,
}: AdminPaymentsTabProps) {
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [previewImg, setPreviewImg] = useState<string | null>(null);

  const [methodForm, setMethodForm] = useState({
    id: '',
    name: '',
    account_number: '',
    account_name: '',
    instructions: '',
    is_enabled: true,
  });

  const handleApprovePayment = async (paymentId: string) => {
    if (!supabase) return;
    setBusyId(paymentId);
    setFeedback(null);
    const { error } = await supabase.rpc('approve_payment_and_registration', {
      p_payment_id: paymentId,
    });
    setBusyId(null);
    if (error) {
      setFeedback(`Error: ${error.message}`);
    } else {
      setFeedback('Payment approved and player slot confirmed.');
      await onRefresh();
    }
  };

  const handleRejectPayment = async (paymentId: string) => {
    if (!supabase) return;
    setBusyId(paymentId);
    setFeedback(null);
    const { error } = await supabase.rpc('reject_payment_and_registration', {
      p_payment_id: paymentId,
      p_reason: rejectReason.trim() || 'Transaction verification failed',
    });
    setBusyId(null);
    setRejectId(null);
    setRejectReason('');
    if (error) {
      setFeedback(`Error: ${error.message}`);
    } else {
      setFeedback('Payment rejected and player notified.');
      await onRefresh();
    }
  };

  const handleReviewRegistration = async (regId: string, status: 'approved' | 'rejected') => {
    if (!supabase) return;
    setBusyId(regId);
    const { error } = await supabase.rpc('admin_review_registration', {
      p_registration_id: regId,
      p_status: status,
      p_reason: status === 'rejected' ? 'Rejected by administrator' : null,
    });
    setBusyId(null);
    if (error) {
      setFeedback(`Error: ${error.message}`);
    } else {
      setFeedback(`Registration ${status}.`);
      await onRefresh();
    }
  };

  const handleSaveMethod = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    const payload = {
      name: methodForm.name.trim(),
      account_number: methodForm.account_number.trim(),
      account_name: methodForm.account_name.trim(),
      instructions: methodForm.instructions.trim(),
      is_enabled: methodForm.is_enabled,
    };
    const { error } = methodForm.id
      ? await supabase.from('payment_methods').update(payload).eq('id', methodForm.id)
      : await supabase.from('payment_methods').insert(payload);

    if (error) {
      setFeedback(`Error: ${error.message}`);
    } else {
      setFeedback('Payment method saved.');
      setMethodForm({
        id: '',
        name: '',
        account_number: '',
        account_name: '',
        instructions: '',
        is_enabled: true,
      });
      await onRefresh();
    }
  };

  return (
    <div className="space-y-8">
      {feedback && (
        <div className="liquid-glass rounded-2xl border-[#3B82F6]/30 bg-[#3B82F6]/10 px-4 py-2.5 text-xs text-slate-800 dark:text-slate-200">
          {feedback}
        </div>
      )}

      {/* Manual Payment Verification Queue */}
      <div className="space-y-3">
        <h2 className="text-lg font-display font-bold text-slate-950 dark:text-white">
          Manual Payment Requests ({payments.length})
        </h2>
        <div className="liquid-glass overflow-hidden rounded-3xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200/70 dark:border-white/10 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3.5 font-medium">Player</th>
                  <th className="px-4 py-3.5 font-medium">Tournament</th>
                  <th className="px-4 py-3.5 font-medium">Method / Sender</th>
                  <th className="px-4 py-3.5 font-medium">TxID / Amount</th>
                  <th className="px-4 py-3.5 font-medium">Screenshot</th>
                  <th className="px-4 py-3.5 font-medium">Status</th>
                  <th className="px-4 py-3.5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/50 dark:divide-white/5">
                {payments.map((p) => {
                  const safeScreenshot = sanitizeExternalUrl(p.screenshot_url);
                  return (
                    <tr key={p.id} className="hover:bg-white/40 dark:hover:bg-white/[0.03]">
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {p.profile?.efootball_username || p.profile?.full_name}
                        </p>
                        <p className="font-mono text-slate-500">{p.profile?.efootball_user_id}</p>
                      </td>
                      <td className="px-4 py-3.5 font-medium">{p.tournament?.name}</td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold">{p.payment_method_name}</p>
                        <p className="font-mono text-slate-500">{p.sender_number}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-mono font-semibold text-slate-900 dark:text-white">
                          {p.transaction_id}
                        </p>
                        <p className="font-mono text-[#8B5CF6]">{p.amount} BDT</p>
                      </td>
                      <td className="px-4 py-3.5">
                        {safeScreenshot ? (
                          <button
                            type="button"
                            onClick={() => setPreviewImg(safeScreenshot)}
                            className="inline-flex items-center gap-1 text-[#3B82F6] hover:underline cursor-pointer"
                          >
                            <span>Inspect</span>
                            <ExternalLink className="h-3 w-3" />
                          </button>
                        ) : (
                          <span className="text-slate-400">None</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 font-semibold uppercase">
                        <span
                          className={
                            p.status === 'approved'
                              ? 'text-emerald-500'
                              : p.status === 'rejected'
                              ? 'text-rose-500'
                              : 'text-amber-500'
                          }
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        {p.status === 'pending' && (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={busyId === p.id}
                              onClick={() => handleApprovePayment(p.id)}
                              className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 text-white font-semibold cursor-pointer"
                            >
                              <Check className="h-3.5 w-3.5" />
                              <span>Approve</span>
                            </button>
                            <button
                              type="button"
                              disabled={busyId === p.id}
                              onClick={() => setRejectId(p.id)}
                              className="inline-flex items-center gap-1 rounded-xl bg-rose-600 hover:bg-rose-500 px-3 py-1.5 text-white font-semibold cursor-pointer"
                            >
                              <X className="h-3.5 w-3.5" />
                              <span>Reject</span>
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {payments.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                      No manual payment requests submitted yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {rejectId && (
          <div className="liquid-glass rounded-2xl border-rose-500/35 bg-rose-500/10 p-4 flex flex-col sm:flex-row items-center gap-3">
            <input
              type="text"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Enter rejection reason (shown to player)..."
              className="flex-1 w-full rounded-xl liquid-input px-3.5 py-2 text-xs"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleRejectPayment(rejectId)}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Confirm Reject
              </button>
              <button
                type="button"
                onClick={() => {
                  setRejectId(null);
                  setRejectReason('');
                }}
                className="rounded-xl liquid-btn-glass px-3.5 py-2 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Registrations Table */}
      <div className="space-y-3">
        <h2 className="text-lg font-display font-bold text-slate-950 dark:text-white">
          Tournament Registrations ({registrations.length})
        </h2>
        <div className="liquid-glass overflow-hidden rounded-3xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200/70 dark:border-white/10 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3.5 font-medium">Player</th>
                  <th className="px-4 py-3.5 font-medium">Tournament</th>
                  <th className="px-4 py-3.5 font-medium">Team / Partner</th>
                  <th className="px-4 py-3.5 font-medium">Status</th>
                  <th className="px-4 py-3.5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/50 dark:divide-white/5">
                {registrations.map((r) => (
                  <tr key={r.id} className="hover:bg-white/40 dark:hover:bg-white/[0.03]">
                    <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-white">
                      {r.profile?.efootball_username || r.profile?.full_name}
                    </td>
                    <td className="px-4 py-3.5">{r.tournament?.name}</td>
                    <td className="px-4 py-3.5 text-slate-500">
                      {r.partner_username ? `${r.team_name || ''} (${r.partner_username})` : '1v1 Solo'}
                    </td>
                    <td className="px-4 py-3.5 font-semibold uppercase">
                      {r.status.replace('_', ' ')}
                    </td>
                    <td className="px-4 py-3.5 text-right space-x-2">
                      <button
                        type="button"
                        disabled={busyId === r.id}
                        onClick={() => handleReviewRegistration(r.id, 'approved')}
                        className="text-emerald-500 font-semibold hover:underline cursor-pointer"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        disabled={busyId === r.id}
                        onClick={() => handleReviewRegistration(r.id, 'rejected')}
                        className="text-rose-500 font-semibold hover:underline cursor-pointer"
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Payment Methods Configurator */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <form
          onSubmit={handleSaveMethod}
          className="xl:col-span-5 liquid-glass rounded-3xl p-5 space-y-3 h-fit"
        >
          <h3 className="text-base font-display font-bold text-slate-950 dark:text-white">
            {methodForm.id ? 'Edit Payment Method' : 'Add Payment Method'}
          </h3>
          <input
            type="text"
            required
            placeholder="Method Name (e.g. bKash, Nagad, Rocket)"
            value={methodForm.name}
            onChange={(e) => setMethodForm((p) => ({ ...p, name: e.target.value }))}
            className="w-full min-h-[38px] rounded-xl liquid-input px-3 py-2 text-xs"
          />
          <input
            type="text"
            required
            placeholder="Account / Phone Number"
            value={methodForm.account_number}
            onChange={(e) => setMethodForm((p) => ({ ...p, account_number: e.target.value }))}
            className="w-full min-h-[38px] rounded-xl liquid-input px-3 py-2 font-mono text-xs"
          />
          <input
            type="text"
            placeholder="Account Holder Name"
            value={methodForm.account_name}
            onChange={(e) => setMethodForm((p) => ({ ...p, account_name: e.target.value }))}
            className="w-full min-h-[38px] rounded-xl liquid-input px-3 py-2 text-xs"
          />
          <textarea
            rows={2}
            placeholder="Instructions for players..."
            value={methodForm.instructions}
            onChange={(e) => setMethodForm((p) => ({ ...p, instructions: e.target.value }))}
            className="w-full rounded-xl liquid-input px-3 py-2 text-xs"
          />
          <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={methodForm.is_enabled}
              onChange={(e) => setMethodForm((p) => ({ ...p, is_enabled: e.target.checked }))}
            />
            <span>Enabled for players</span>
          </label>
          <button
            type="submit"
            className="w-full min-h-[42px] rounded-2xl liquid-btn-primary py-2 text-xs font-semibold text-white cursor-pointer"
          >
            {methodForm.id ? 'Update Method' : 'Save Method'}
          </button>
        </form>

        <div className="xl:col-span-7 space-y-3">
          <h3 className="text-base font-display font-bold text-slate-950 dark:text-white">
            Configured Payment Methods
          </h3>
          {paymentMethods.map((m) => (
            <div
              key={m.id}
              className="liquid-glass flex items-center justify-between gap-4 rounded-2xl p-4 text-xs"
            >
              <div>
                <p className="font-bold text-slate-900 dark:text-white">
                  {m.name} ·{' '}
                  <span className={m.is_enabled ? 'text-emerald-500' : 'text-slate-400'}>
                    {m.is_enabled ? 'Enabled' : 'Disabled'}
                  </span>
                </p>
                <p className="font-mono text-[#3B82F6] mt-0.5">{m.account_number}</p>
                <p className="text-slate-500 mt-1">{m.instructions}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setMethodForm({
                    id: m.id,
                    name: m.name,
                    account_number: m.account_number,
                    account_name: m.account_name,
                    instructions: m.instructions,
                    is_enabled: m.is_enabled,
                  })
                }
                className="rounded-xl liquid-btn-glass px-3.5 py-1.5 font-semibold cursor-pointer shrink-0"
              >
                Edit
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Screenshot Lightbox */}
      {previewImg && (
        <div
          onClick={() => setPreviewImg(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
        >
          <div className="relative max-w-2xl w-full liquid-glass-elevated rounded-3xl p-4">
            <button
              type="button"
              onClick={() => setPreviewImg(null)}
              className="mb-3 ml-auto block rounded-xl liquid-btn-glass px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
            >
              Close
            </button>
            <img
              src={previewImg}
              alt="Payment Screenshot"
              referrerPolicy="no-referrer"
              className="max-h-[75vh] w-full rounded-2xl object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
