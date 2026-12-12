import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, ShieldAlert, Upload } from 'lucide-react';
import {
  isRealAssetUrl,
  supabase,
  uploadImageToBucket,
  validateImageUpload,
} from '@/src/lib/supabase';
import { useAuth } from '@/src/contexts/AuthContext';
import { useSite } from '@/src/contexts/SiteContext';
import { BracketTree } from '@/src/components/BracketTree';
import { AdSlot } from '@/src/components/AdSlot';
import { getStatusLabelStyle } from '@/src/components/TournamentCard';
import {
  Calendar3D,
  CreditCard3D,
  MatchBall3D,
  Trophy3D,
  Users3D,
} from '@/src/components/Icons3D';
import type {
  Match,
  Payment,
  PaymentMethod,
  Tournament,
  TournamentRegistration,
} from '@/src/types/database';

export function TournamentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user, profile } = useAuth();
  const { website } = useSite();

  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [approvedPlayers, setApprovedPlayers] = useState<TournamentRegistration[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [myRegistration, setMyRegistration] = useState<TournamentRegistration | null>(null);
  const [myPayment, setMyPayment] = useState<Payment | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'bracket' | 'players'>('overview');

  const [selectedMethodId, setSelectedMethodId] = useState('');
  const [teamName, setTeamName] = useState('');
  const [partnerUsername, setPartnerUsername] = useState('');
  const [partnerEfootballId, setPartnerEfootballId] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [senderNumber, setSenderNumber] = useState('');
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!supabase || !id) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const client = supabase;

    const [tRes, methodsRes, approvedRes, matchesRes] = await Promise.all([
      client.from('tournaments').select('*').eq('id', id).maybeSingle(),
      client
        .from('payment_methods')
        .select('*')
        .eq('is_enabled', true)
        .order('sort_order', { ascending: true }),
      client
        .from('tournament_registrations')
        .select('*, profile:profiles(id,full_name,efootball_username,efootball_user_id)')
        .eq('tournament_id', id)
        .eq('status', 'approved')
        .order('created_at', { ascending: true }),
      client
        .from('matches')
        .select(
          '*, player1:profiles!matches_player1_id_fkey(id,full_name,efootball_username,efootball_user_id), player2:profiles!matches_player2_id_fkey(id,full_name,efootball_username,efootball_user_id), winner:profiles!matches_winner_id_fkey(id,full_name,efootball_username,efootball_user_id)'
        )
        .eq('tournament_id', id)
        .order('match_number', { ascending: true }),
    ]);

    setTournament((tRes.data as Tournament | null) ?? null);
    const enabledMethods = (methodsRes.data as PaymentMethod[]) || [];
    setPaymentMethods(enabledMethods);
    if (enabledMethods.length > 0 && !selectedMethodId) {
      setSelectedMethodId(enabledMethods[0].id);
    }
    setApprovedPlayers((approvedRes.data as TournamentRegistration[]) || []);
    setMatches((matchesRes.data as Match[]) || []);

    if (user?.id) {
      const [{ data: regData }, { data: payData }] = await Promise.all([
        client
          .from('tournament_registrations')
          .select('*')
          .eq('tournament_id', id)
          .eq('user_id', user.id)
          .maybeSingle(),
        client
          .from('payments')
          .select('*')
          .eq('tournament_id', id)
          .eq('user_id', user.id)
          .maybeSingle(),
      ]);
      setMyRegistration((regData as TournamentRegistration | null) ?? null);
      setMyPayment((payData as Payment | null) ?? null);
    }

    setLoading(false);
  }, [id, user?.id, selectedMethodId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !tournament || !user) return;
    setSubmitError(null);
    setSubmitSuccess(null);

    const isPaid = Number(tournament.entry_fee) > 0;

    if (tournament.format === '2v2' && (!partnerUsername.trim() || !partnerEfootballId.trim())) {
      setSubmitError('Partner eFootball Username and Partner eFootball ID are required for 2v2.');
      return;
    }

    if (isPaid) {
      if (!selectedMethodId) {
        setSubmitError('Please select a payment method.');
        return;
      }
      if (!transactionId.trim() || !senderNumber.trim()) {
        setSubmitError('Transaction ID and Sender Number are required.');
        return;
      }
      if (!screenshotFile) {
        setSubmitError('Please upload your payment screenshot.');
        return;
      }
      const imgErr = validateImageUpload(screenshotFile);
      if (imgErr) {
        setSubmitError(imgErr);
        return;
      }
    }

    setSubmitting(true);
    try {
      let screenshotUrl: string | null = null;
      if (isPaid && screenshotFile) {
        screenshotUrl = await uploadImageToBucket('payment-screenshots', user.id, screenshotFile);
      }

      const { error: rpcError } = await supabase.rpc('submit_tournament_registration', {
        p_tournament_id: tournament.id,
        p_team_name: teamName.trim() || null,
        p_partner_username: partnerUsername.trim() || null,
        p_partner_efootball_id: partnerEfootballId.trim() || null,
        p_payment_method_id: isPaid ? selectedMethodId : null,
        p_transaction_id: isPaid ? transactionId.trim() : null,
        p_sender_number: isPaid ? senderNumber.trim() : null,
        p_screenshot_url: screenshotUrl,
      });

      if (rpcError) {
        throw new Error(rpcError.message);
      }

      setSubmitSuccess(
        'Registration submitted. Your slot will be confirmed once an administrator verifies and approves your entry.'
      );
      setTransactionId('');
      setSenderNumber('');
      setScreenshotFile(null);
      await loadData();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to submit registration.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 space-y-6">
        <div className="h-72 animate-pulse rounded-3xl liquid-glass" />
      </div>
    );
  }

  if (!tournament) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <div className="liquid-glass-elevated rounded-3xl p-10 text-center space-y-4">
          <Trophy3D className="mx-auto h-12 w-12" />
          <h1 className="text-2xl font-display font-bold text-slate-950 dark:text-white">
            Tournament Not Found
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            This tournament may be unpublished, removed, or Supabase is not yet configured.
          </p>
          <Link
            to="/tournaments"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl liquid-btn-primary px-5 text-sm font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Tournaments</span>
          </Link>
        </div>
      </div>
    );
  }

  const currency = website.default_currency || 'BDT';
  const isPaid = Number(tournament.entry_fee) > 0;
  const deadlinePassed = new Date(tournament.registration_deadline).getTime() < Date.now();
  const slotsAvailable = tournament.confirmed_slots < tournament.max_slots;
  const canAttemptRegistration =
    website.allow_registrations &&
    tournament.status === 'Registration Open' &&
    !deadlinePassed &&
    slotsAvailable &&
    (!myRegistration || myRegistration.status === 'rejected' || myRegistration.status === 'cancelled');

  const selectedMethod = paymentMethods.find((m) => m.id === selectedMethodId) || null;
  const poster = isRealAssetUrl(tournament.poster_url);

  return (
    <div className="mx-auto max-w-7xl px-3 py-8 sm:px-6 sm:py-10 lg:px-8 space-y-8">
      <Link
        to="/tournaments"
        className="inline-flex items-center gap-2 rounded-xl liquid-btn-glass px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-[#8B5CF6]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>All Tournaments</span>
      </Link>

      {/* Header Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-3xl liquid-glass-elevated">
        <div className="lg:col-span-5 relative min-h-[220px] sm:min-h-[260px] bg-gradient-to-br from-slate-900 via-[#121D3A] to-[#231642] flex items-center justify-center overflow-hidden">
          {poster ? (
            <img
              src={poster}
              alt={tournament.name}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="relative flex flex-col items-center justify-center p-8 text-center">
              <div className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-md">
                <MatchBall3D className="mx-auto h-14 w-14" />
                <p className="mt-3 text-xs font-mono uppercase tracking-widest text-slate-200">
                  {tournament.format} · {tournament.game_mode}
                </p>
              </div>
            </div>
          )}
        </div>
        <div className="lg:col-span-7 p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-[#3B82F6]">
              {tournament.format === 'Custom' && tournament.custom_format_label
                ? tournament.custom_format_label
                : tournament.format}
            </span>
            <span>·</span>
            <span>{tournament.game_mode}</span>
            <span>·</span>
            <span className={`font-semibold ${getStatusLabelStyle(tournament.status)}`}>
              {tournament.status}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-950 dark:text-white">
            {tournament.name}
          </h1>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {tournament.description}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-slate-200/70 dark:border-white/10 pt-5 text-sm">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Entry Fee</p>
              <p className="mt-0.5 font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                {isPaid ? `${tournament.entry_fee} ${currency}` : 'Free'}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Trophy3D className="h-4 w-4" />
                <span>Prize Pool</span>
              </p>
              <p className="mt-0.5 font-mono font-bold text-amber-600 dark:text-amber-400">
                {tournament.prize_pool}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Users3D className="h-4 w-4" />
                <span>Confirmed Slots</span>
              </p>
              <p className="mt-0.5 font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                {tournament.confirmed_slots} / {tournament.max_slots}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Calendar3D className="h-4 w-4" />
                <span>Tournament Date</span>
              </p>
              <p className="mt-0.5 text-xs font-medium text-slate-800 dark:text-slate-200">
                {new Date(tournament.tournament_date).toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      <AdSlot placement="tournament_details" />

      {/* Section Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar rounded-2xl liquid-segment p-1.5 max-w-full sm:w-fit">
        {(
          [
            { id: 'overview', label: 'Overview & Registration' },
            { id: 'bracket', label: `Bracket & Matches (${matches.length})` },
            { id: 'players', label: `Confirmed Players (${approvedPlayers.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === tab.id
                ? 'liquid-glass-elevated text-slate-950 dark:text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
          <div className="lg:col-span-6 space-y-6">
            <div className="liquid-glass rounded-3xl p-6 space-y-4">
              <h2 className="text-lg font-display font-bold text-slate-950 dark:text-white flex items-center gap-2.5">
                <Calendar3D className="h-6 w-6" />
                <span>Schedule & Deadlines</span>
              </h2>
              <div className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                <p className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-[#8B5CF6] shrink-0" />
                  <span>
                    Registration Closes:{' '}
                    <strong className="text-slate-900 dark:text-white">
                      {new Date(tournament.registration_deadline).toLocaleString()}
                    </strong>
                  </span>
                </p>
                {tournament.match_schedule && (
                  <p className="pt-2 whitespace-pre-line leading-relaxed">
                    {tournament.match_schedule}
                  </p>
                )}
              </div>
            </div>

            <div className="liquid-glass rounded-3xl p-6 space-y-3">
              <h2 className="text-lg font-display font-bold text-slate-950 dark:text-white">
                Tournament Rules
              </h2>
              <p className="text-sm leading-relaxed whitespace-pre-line text-slate-600 dark:text-slate-300">
                {tournament.rules ||
                  'Standard PES tournament fair-play rules apply. Check-in 15 minutes before kickoff.'}
              </p>
            </div>

            <AdSlot placement="sidebar" />
          </div>

          <div className="lg:col-span-6">
            <div className="liquid-glass-elevated rounded-3xl p-6 space-y-5">
              <h2 className="text-lg font-display font-bold text-slate-950 dark:text-white flex items-center gap-2.5">
                <CreditCard3D className="h-6 w-6" />
                <span>Tournament Registration & Payment</span>
              </h2>

              {myRegistration && (
                <div
                  className={`rounded-2xl border p-4 text-sm ${
                    myRegistration.status === 'approved'
                      ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      : myRegistration.status === 'rejected'
                      ? 'border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                      : 'border-amber-500/35 bg-amber-500/10 text-amber-800 dark:text-amber-300'
                  }`}
                >
                  <p className="font-semibold">
                    Current Registration Status:{' '}
                    <span className="uppercase">{myRegistration.status.replace('_', ' ')}</span>
                  </p>
                  {myPayment && (
                    <p className="mt-1 text-xs font-mono">
                      Payment ({myPayment.payment_method_name}): TxID {myPayment.transaction_id} ·{' '}
                      {myPayment.status.toUpperCase()}
                    </p>
                  )}
                  {myRegistration.rejection_reason && (
                    <p className="mt-1 text-xs">Reason: {myRegistration.rejection_reason}</p>
                  )}
                </div>
              )}

              {!user ? (
                <div className="liquid-glass-subtle rounded-2xl p-6 text-center space-y-4">
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Sign in to your PES tournament player account to register and submit payment verification.
                  </p>
                  <Link
                    to="/login"
                    className="inline-flex min-h-[44px] items-center rounded-2xl liquid-btn-primary px-6 text-sm font-semibold text-white"
                  >
                    Sign In to Register
                  </Link>
                </div>
              ) : profile?.is_suspended ? (
                <div className="flex items-start gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-600 dark:text-rose-300">
                  <ShieldAlert className="h-5 w-5 shrink-0" />
                  <span>Your account is suspended and cannot enter tournaments.</span>
                </div>
              ) : !canAttemptRegistration ? (
                <div className="liquid-glass-subtle rounded-2xl p-5 text-sm text-slate-600 dark:text-slate-300">
                  {myRegistration?.status === 'approved'
                    ? 'Your registration and payment are approved. You are confirmed for this tournament.'
                    : myRegistration?.status === 'pending_verification'
                    ? 'Your registration and payment proof are currently under administrator review. Your slot will be confirmed once approved.'
                    : deadlinePassed
                    ? 'Registration deadline has passed for this tournament.'
                    : !slotsAvailable
                    ? 'All confirmed tournament slots are filled.'
                    : 'Registration is currently closed for this tournament.'}
                </div>
              ) : (
                <form onSubmit={handleRegisterSubmit} className="space-y-4">
                  {submitError && (
                    <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-600 dark:text-rose-300">
                      {submitError}
                    </div>
                  )}
                  {submitSuccess && (
                    <div className="flex items-start gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{submitSuccess}</span>
                    </div>
                  )}

                  <div className="liquid-glass-subtle rounded-2xl p-3.5 text-xs space-y-1">
                    <p className="text-slate-500 dark:text-slate-400">Registering as</p>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {profile?.efootball_username || profile?.full_name} (ID:{' '}
                      <span className="font-mono">{profile?.efootball_user_id}</span>)
                    </p>
                  </div>

                  {tournament.format === '2v2' && (
                    <div className="liquid-glass-subtle space-y-3 rounded-2xl p-4">
                      <p className="text-xs font-semibold text-slate-900 dark:text-white">
                        2v2 Team Details
                      </p>
                      <input
                        type="text"
                        value={teamName}
                        onChange={(e) => setTeamName(e.target.value)}
                        placeholder="Team Name (Optional)"
                        className="w-full min-h-[42px] rounded-xl liquid-input px-3.5 py-2 text-sm text-slate-900 dark:text-white"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          required
                          value={partnerUsername}
                          onChange={(e) => setPartnerUsername(e.target.value)}
                          placeholder="Partner eFootball Username *"
                          className="w-full min-h-[42px] rounded-xl liquid-input px-3.5 py-2 text-sm text-slate-900 dark:text-white"
                        />
                        <input
                          type="text"
                          required
                          value={partnerEfootballId}
                          onChange={(e) => setPartnerEfootballId(e.target.value)}
                          placeholder="Partner eFootball ID *"
                          className="w-full min-h-[42px] rounded-xl liquid-input px-3.5 py-2 font-mono text-sm text-slate-900 dark:text-white"
                        />
                      </div>
                    </div>
                  )}

                  {isPaid && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                          1. Select Payment Method ({tournament.entry_fee} {currency})
                        </label>
                        {paymentMethods.length > 0 ? (
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {paymentMethods.map((method) => (
                              <button
                                key={method.id}
                                type="button"
                                onClick={() => setSelectedMethodId(method.id)}
                                className={`min-h-[42px] rounded-xl px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                                  selectedMethodId === method.id
                                    ? 'liquid-btn-primary text-white'
                                    : 'liquid-btn-glass text-slate-700 dark:text-slate-200'
                                }`}
                              >
                                {method.name}
                              </button>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-amber-500">
                            No payment methods are currently enabled by the administrator.
                          </p>
                        )}
                      </div>

                      {selectedMethod && (
                        <div className="liquid-glass-subtle rounded-2xl border-[#3B82F6]/30 bg-[#3B82F6]/10 p-4 space-y-1.5 text-xs">
                          <p className="font-semibold text-slate-900 dark:text-white">
                            Send {tournament.entry_fee} {currency} via {selectedMethod.name}
                          </p>
                          <p className="font-mono text-sm font-bold text-[#3B82F6]">
                            {selectedMethod.account_number}{' '}
                            {selectedMethod.account_name ? `(${selectedMethod.account_name})` : ''}
                          </p>
                          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                            {selectedMethod.instructions}
                          </p>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                            2. Transaction ID *
                          </label>
                          <input
                            type="text"
                            required
                            value={transactionId}
                            onChange={(e) => setTransactionId(e.target.value)}
                            placeholder="e.g. TXN8A9B2C"
                            className="w-full min-h-[42px] rounded-xl liquid-input px-3.5 py-2 font-mono text-sm text-slate-900 dark:text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                            3. Sender Number / Account *
                          </label>
                          <input
                            type="text"
                            required
                            value={senderNumber}
                            onChange={(e) => setSenderNumber(e.target.value)}
                            placeholder="017XXXXXXXX"
                            className="w-full min-h-[42px] rounded-xl liquid-input px-3.5 py-2 font-mono text-sm text-slate-900 dark:text-white"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                          4. Upload Payment Screenshot (PNG/JPG/WebP, max 5MB) *
                        </label>
                        <label className="liquid-glass-subtle flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border-dashed px-4 py-4 text-xs text-slate-600 dark:text-slate-300 hover:border-[#8B5CF6] cursor-pointer">
                          <Upload className="h-4 w-4 text-[#8B5CF6] shrink-0" />
                          <span className="truncate">
                            {screenshotFile
                              ? screenshotFile.name
                              : 'Choose payment receipt screenshot'}
                          </span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            className="sr-only"
                            onChange={(e) => setScreenshotFile(e.target.files?.[0] || null)}
                          />
                        </label>
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting || (isPaid && paymentMethods.length === 0)}
                    className="w-full min-h-[48px] rounded-2xl liquid-btn-primary disabled:opacity-50 py-3 text-sm font-semibold text-white cursor-pointer"
                  >
                    {submitting
                      ? 'Submitting Verification...'
                      : isPaid
                      ? 'Submit Payment & Registration Request'
                      : 'Submit Free Registration'}
                  </button>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center">
                    Slots are confirmed only after administrator verification.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'bracket' && <BracketTree matches={matches} />}

      {activeTab === 'players' && (
        <div className="liquid-glass overflow-hidden rounded-3xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200/70 dark:border-white/10 text-xs text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3.5 font-medium">#</th>
                  <th className="px-4 py-3.5 font-medium">eFootball Username</th>
                  <th className="px-4 py-3.5 font-medium">eFootball ID</th>
                  {tournament.format === '2v2' && (
                    <th className="px-4 py-3.5 font-medium">Team / Partner</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/50 dark:divide-white/5">
                {approvedPlayers.length > 0 ? (
                  approvedPlayers.map((reg, idx) => (
                    <tr key={reg.id} className="hover:bg-white/40 dark:hover:bg-white/[0.03]">
                      <td className="px-4 py-3.5 font-mono tabular-nums text-[#8B5CF6] font-bold">
                        {idx + 1}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-white">
                        {reg.profile?.efootball_username || reg.profile?.full_name || 'Player'}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-300">
                        {reg.profile?.efootball_user_id}
                      </td>
                      {tournament.format === '2v2' && (
                        <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                          {reg.team_name ? `${reg.team_name} · ` : ''}
                          {reg.partner_username} ({reg.partner_efootball_id})
                        </td>
                      )}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="px-4 py-10 text-center text-sm text-slate-500">
                      No confirmed players yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
