import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Upload } from 'lucide-react';
import { supabase, uploadImageToBucket, validateImageUpload } from '@/src/lib/supabase';
import { useAuth } from '@/src/contexts/AuthContext';
import { useSite } from '@/src/contexts/SiteContext';
import { BrandLogo } from '@/src/components/BrandLogo';
import { AdSlot } from '@/src/components/AdSlot';
import {
  Bell3D,
  Calendar3D,
  CreditCard3D,
  Dashboard3D,
  Settings3D,
  Shield3D,
  Trophy3D,
} from '@/src/components/Icons3D';
import type {
  Match,
  NotificationItem,
  Payment,
  TournamentRegistration,
} from '@/src/types/database';

type DashTab = 'overview' | 'tournaments' | 'matches' | 'payments' | 'notifications' | 'settings';

export function DashboardPage() {
  const { user, profile, isAdmin, refreshProfile, updatePassword } = useAuth();
  const { website } = useSite();

  const [tab, setTab] = useState<DashTab>('overview');
  const [registrations, setRegistrations] = useState<TournamentRegistration[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [fullName, setFullName] = useState('');
  const [efootballUsername, setEfootballUsername] = useState('');
  const [efootballUserId, setEfootballUserId] = useState('');
  const [phone, setPhone] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState<string | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setEfootballUsername(profile.efootball_username || '');
      setEfootballUserId(profile.efootball_user_id || '');
      setPhone(profile.phone || '');
    }
  }, [profile]);

  const loadDashboard = useCallback(async () => {
    if (!supabase || !user?.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const client = supabase;

    const [regRes, matchRes, payRes, notifRes] = await Promise.all([
      client
        .from('tournament_registrations')
        .select('*, tournament:tournaments(*)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false }),
      client
        .from('matches')
        .select(
          '*, tournament:tournaments(id,name), player1:profiles!matches_player1_id_fkey(id,full_name,efootball_username), player2:profiles!matches_player2_id_fkey(id,full_name,efootball_username), winner:profiles!matches_winner_id_fkey(id,full_name,efootball_username)'
        )
        .or(`player1_id.eq.${user.id},player2_id.eq.${user.id}`)
        .order('scheduled_at', { ascending: false }),
      client
        .from('payments')
        .select('*, tournament:tournaments(id,name)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false }),
      client
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(30),
    ]);

    setRegistrations((regRes.data as TournamentRegistration[]) || []);
    setMatches((matchRes.data as Match[]) || []);
    setPayments((payRes.data as Payment[]) || []);
    setNotifications((notifRes.data as NotificationItem[]) || []);
    setLoading(false);
  }, [user?.id]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !user) return;
    setSavingProfile(true);
    setProfileMsg(null);
    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: fullName.trim(),
        efootball_username: efootballUsername.trim(),
        efootball_user_id: efootballUserId.trim(),
        phone: phone.trim() || null,
      })
      .eq('id', user.id);
    setSavingProfile(false);
    if (error) {
      setProfileMsg(`Error: ${error.message}`);
    } else {
      await refreshProfile();
      setProfileMsg('Profile updated successfully.');
    }
  };

  const handleAvatarUpload = async (file: File) => {
    if (!supabase || !user) return;
    const err = validateImageUpload(file);
    if (err) {
      setProfileMsg(`Error: ${err}`);
      return;
    }
    setUploadingAvatar(true);
    setProfileMsg(null);
    try {
      const url = await uploadImageToBucket('avatars', user.id, file);
      const { error } = await supabase.from('profiles').update({ avatar_url: url }).eq('id', user.id);
      if (error) throw new Error(error.message);
      await refreshProfile();
      setProfileMsg('Profile picture updated.');
    } catch (e) {
      setProfileMsg(e instanceof Error ? `Error: ${e.message}` : 'Avatar upload failed.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg(null);
    if (newPassword.length < 8) {
      setPasswordMsg('Error: Password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg('Error: Passwords do not match.');
      return;
    }
    const { error } = await updatePassword(newPassword);
    if (error) {
      setPasswordMsg(`Error: ${error}`);
    } else {
      setPasswordMsg('Password updated successfully.');
      setNewPassword('');
      setConfirmPassword('');
    }
  };

  const markNotificationRead = async (notifId: string) => {
    if (!supabase) return;
    await supabase.from('notifications').update({ is_read: true }).eq('id', notifId);
    setNotifications((prev) => prev.map((n) => (n.id === notifId ? { ...n, is_read: true } : n)));
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;
  const upcomingMatches = matches.filter((m) => m.status === 'scheduled' || m.status === 'live');
  const completedMatches = matches.filter((m) => m.status === 'completed');
  const currency = website.default_currency || 'BDT';

  const navItems: {
    id: DashTab;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'overview', label: 'Overview', Icon: Dashboard3D },
    { id: 'tournaments', label: `My Tournaments (${registrations.length})`, Icon: Trophy3D },
    { id: 'matches', label: `Matches (${matches.length})`, Icon: Calendar3D },
    { id: 'payments', label: `Payments (${payments.length})`, Icon: CreditCard3D },
    { id: 'notifications', label: `Notifications (${unreadCount})`, Icon: Bell3D },
    { id: 'settings', label: 'Account Settings', Icon: Settings3D },
  ];

  return (
    <div className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-8 lg:px-8 space-y-6">
      {/* Header Profile Summary */}
      <div className="liquid-glass-elevated rounded-3xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-center gap-4 min-w-0">
          {profile?.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={profile.full_name}
              referrerPolicy="no-referrer"
              className="h-14 w-14 sm:h-16 sm:w-16 rounded-2xl object-cover ring-2 ring-white/25 shrink-0"
            />
          ) : (
            <div className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-2xl liquid-glass-subtle p-2 shrink-0">
              <BrandLogo sizeClass="h-11 w-auto" showWordmark={false} />
            </div>
          )}
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-display font-bold text-slate-950 dark:text-white truncate">
              {profile?.efootball_username || profile?.full_name || 'Player Dashboard'}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {profile?.full_name} · eFootball ID:{' '}
              <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                {profile?.efootball_user_id || 'Not set'}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            to="/tournaments"
            className="inline-flex min-h-[42px] items-center rounded-2xl liquid-btn-primary px-4 text-xs font-semibold text-white whitespace-nowrap"
          >
            Browse Tournaments
          </Link>
          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-2xl liquid-btn-glass px-4 text-xs font-semibold text-[#8B5CF6] whitespace-nowrap"
            >
              <Shield3D className="h-4 w-4" />
              <span>Admin Panel</span>
            </Link>
          )}
        </div>
      </div>

      {/* Responsive Shell: Mobile Horizontal Glass Track + Desktop Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-3">
          {/* Mobile & Tablet Horizontal Scrollable Tabs */}
          <div className="flex lg:hidden items-center gap-1.5 overflow-x-auto no-scrollbar rounded-2xl liquid-segment p-1.5 max-w-full">
            {navItems.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                  tab === id
                    ? 'liquid-glass-elevated text-slate-950 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {/* Desktop Liquid Glass Sidebar */}
          <nav
            aria-label="Dashboard sections"
            className="hidden lg:flex flex-col gap-1.5 liquid-glass rounded-3xl p-2.5 sticky top-24"
          >
            {navItems.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`flex min-h-[44px] w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left text-xs font-semibold transition-all cursor-pointer ${
                  tab === id
                    ? 'liquid-glass-elevated text-slate-950 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-white/40 dark:hover:bg-white/5'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="truncate">{label}</span>
              </button>
            ))}
          </nav>
        </aside>

        <div className="lg:col-span-9 min-w-0">
          {loading ? (
            <div className="h-56 animate-pulse rounded-3xl liquid-glass" />
          ) : (
            <>
              {tab === 'overview' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                    <div className="liquid-glass rounded-2xl p-4 sm:p-5">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Leaderboard Points
                      </p>
                      <p className="mt-1.5 text-2xl font-display font-bold font-mono tabular-nums text-[#8B5CF6]">
                        {profile?.points ?? 0}
                      </p>
                    </div>
                    <div className="liquid-glass rounded-2xl p-4 sm:p-5">
                      <p className="text-xs text-slate-500 dark:text-slate-400">Record (W-D-L)</p>
                      <p className="mt-1.5 text-2xl font-display font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                        {profile?.wins ?? 0}-{profile?.draws ?? 0}-{profile?.losses ?? 0}
                      </p>
                    </div>
                    <div className="liquid-glass rounded-2xl p-4 sm:p-5">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Registered Events
                      </p>
                      <p className="mt-1.5 text-2xl font-display font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                        {registrations.length}
                      </p>
                    </div>
                    <div className="liquid-glass rounded-2xl p-4 sm:p-5">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Upcoming Matches
                      </p>
                      <p className="mt-1.5 text-2xl font-display font-bold font-mono tabular-nums text-[#3B82F6]">
                        {upcomingMatches.length}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="liquid-glass rounded-3xl p-6 space-y-4">
                      <h2 className="text-base font-display font-bold text-slate-950 dark:text-white">
                        Upcoming Fixtures
                      </h2>
                      {upcomingMatches.length > 0 ? (
                        <div className="space-y-3">
                          {upcomingMatches.slice(0, 4).map((m) => (
                            <div
                              key={m.id}
                              className="liquid-glass-subtle rounded-2xl p-3.5 text-sm"
                            >
                              <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                                {m.tournament?.name} · {m.round_name}
                              </p>
                              <p className="font-semibold text-slate-900 dark:text-white">
                                {m.player1?.efootball_username || 'TBD'} vs{' '}
                                {m.player2?.efootball_username || 'TBD'}
                              </p>
                              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                {m.scheduled_at
                                  ? new Date(m.scheduled_at).toLocaleString()
                                  : 'Schedule TBD'}
                              </p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          No upcoming matches scheduled yet.
                        </p>
                      )}
                    </div>

                    <div className="liquid-glass rounded-3xl p-6 space-y-4">
                      <h2 className="text-base font-display font-bold text-slate-950 dark:text-white">
                        Recent Match Results
                      </h2>
                      {completedMatches.length > 0 ? (
                        <div className="space-y-3">
                          {completedMatches.slice(0, 4).map((m) => (
                            <div
                              key={m.id}
                              className="liquid-glass-subtle flex items-center justify-between gap-3 rounded-2xl p-3.5 text-sm"
                            >
                              <div className="min-w-0">
                                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                  {m.tournament?.name}
                                </p>
                                <p className="font-semibold text-slate-900 dark:text-white truncate">
                                  {m.player1?.efootball_username} vs {m.player2?.efootball_username}
                                </p>
                              </div>
                              <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-white shrink-0">
                                {m.player1_score ?? 0} - {m.player2_score ?? 0}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          Your completed match history will appear here.
                        </p>
                      )}
                    </div>
                  </div>

                  <AdSlot placement="dashboard" />
                </div>
              )}

              {tab === 'tournaments' && (
                <div className="liquid-glass overflow-hidden rounded-3xl">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-200/70 dark:border-white/10 text-xs text-slate-500 dark:text-slate-400">
                        <tr>
                          <th className="px-4 py-3.5 font-medium">Tournament</th>
                          <th className="px-4 py-3.5 font-medium">Format</th>
                          <th className="px-4 py-3.5 font-medium">Registration Status</th>
                          <th className="px-4 py-3.5 font-medium">Date</th>
                          <th className="px-4 py-3.5 font-medium text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/50 dark:divide-white/5">
                        {registrations.length > 0 ? (
                          registrations.map((reg) => (
                            <tr key={reg.id} className="hover:bg-white/40 dark:hover:bg-white/[0.03]">
                              <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-white">
                                {reg.tournament?.name || 'Tournament'}
                              </td>
                              <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                                {reg.tournament?.format}
                              </td>
                              <td className="px-4 py-3.5 text-xs">
                                <span
                                  className={`font-semibold uppercase ${
                                    reg.status === 'approved'
                                      ? 'text-emerald-500'
                                      : reg.status === 'rejected'
                                      ? 'text-rose-500'
                                      : 'text-amber-500'
                                  }`}
                                >
                                  {reg.status.replace('_', ' ')}
                                </span>
                                {reg.rejection_reason && (
                                  <p className="text-rose-400 mt-0.5">{reg.rejection_reason}</p>
                                )}
                              </td>
                              <td className="px-4 py-3.5 text-xs text-slate-500">
                                {reg.tournament?.tournament_date
                                  ? new Date(reg.tournament.tournament_date).toLocaleDateString()
                                  : '-'}
                              </td>
                              <td className="px-4 py-3.5 text-right">
                                <Link
                                  to={`/tournaments/${reg.tournament_id}`}
                                  className="text-xs font-semibold text-[#8B5CF6] hover:underline"
                                >
                                  Open
                                </Link>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={5} className="px-4 py-10 text-center text-sm text-slate-500">
                              You have not registered for any tournaments yet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {tab === 'matches' && (
                <div className="space-y-3">
                  {matches.length > 0 ? (
                    matches.map((m) => (
                      <div
                        key={m.id}
                        className="liquid-glass flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl p-5"
                      >
                        <div>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {m.tournament?.name} · {m.round_name} ·{' '}
                            <span className="uppercase font-semibold">{m.status}</span>
                          </p>
                          <p className="mt-1 text-base font-semibold text-slate-900 dark:text-white">
                            {m.player1?.efootball_username || 'TBD'} vs{' '}
                            {m.player2?.efootball_username || 'TBD'}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {m.scheduled_at
                              ? new Date(m.scheduled_at).toLocaleString()
                              : 'Schedule TBD'}
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="liquid-glass-subtle rounded-2xl px-4 py-2 font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                            {m.player1_score ?? '-'} : {m.player2_score ?? '-'}
                          </span>
                          {m.winner && (
                            <span className="text-xs font-semibold text-emerald-500">
                              Winner: {m.winner.efootball_username}
                            </span>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="liquid-glass rounded-3xl p-10 text-center text-sm text-slate-500">
                      No matches assigned to your account yet.
                    </div>
                  )}
                </div>
              )}

              {tab === 'payments' && (
                <div className="liquid-glass overflow-hidden rounded-3xl">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-200/70 dark:border-white/10 text-xs text-slate-500 dark:text-slate-400">
                        <tr>
                          <th className="px-4 py-3.5 font-medium">Tournament</th>
                          <th className="px-4 py-3.5 font-medium">Method</th>
                          <th className="px-4 py-3.5 font-medium">Transaction ID</th>
                          <th className="px-4 py-3.5 font-medium text-right">Amount</th>
                          <th className="px-4 py-3.5 font-medium">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/50 dark:divide-white/5">
                        {payments.length > 0 ? (
                          payments.map((p) => (
                            <tr key={p.id} className="hover:bg-white/40 dark:hover:bg-white/[0.03]">
                              <td className="px-4 py-3.5 font-medium text-slate-900 dark:text-white">
                                {p.tournament?.name || 'Tournament'}
                              </td>
                              <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                                {p.payment_method_name}
                              </td>
                              <td className="px-4 py-3.5 font-mono text-xs text-slate-700 dark:text-slate-200">
                                {p.transaction_id}
                              </td>
                              <td className="px-4 py-3.5 text-right font-mono tabular-nums font-semibold">
                                {p.amount} {currency}
                              </td>
                              <td className="px-4 py-3.5 text-xs">
                                <span
                                  className={`font-semibold uppercase ${
                                    p.status === 'approved'
                                      ? 'text-emerald-500'
                                      : p.status === 'rejected'
                                      ? 'text-rose-500'
                                      : 'text-amber-500'
                                  }`}
                                >
                                  {p.status}
                                </span>
                                {p.rejection_reason && (
                                  <p className="text-rose-400 mt-0.5">{p.rejection_reason}</p>
                                )}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={5} className="px-4 py-10 text-center text-sm text-slate-500">
                              No payment submissions recorded.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {tab === 'notifications' && (
                <div className="space-y-3">
                  {notifications.length > 0 ? (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`liquid-glass flex items-start justify-between gap-4 rounded-3xl p-4 sm:p-5 ${
                          !n.is_read ? 'border-[#8B5CF6]/45' : ''
                        }`}
                      >
                        <div className="space-y-1">
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">
                            {n.title}
                          </p>
                          <p className="text-xs text-slate-600 dark:text-slate-300">{n.message}</p>
                          <p className="text-[11px] text-slate-400">
                            {new Date(n.created_at).toLocaleString()}
                          </p>
                        </div>
                        {!n.is_read && (
                          <button
                            type="button"
                            onClick={() => markNotificationRead(n.id)}
                            className="inline-flex items-center gap-1 rounded-xl liquid-btn-glass px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer shrink-0"
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span>Mark read</span>
                          </button>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="liquid-glass rounded-3xl p-10 text-center text-sm text-slate-500">
                      No notifications yet.
                    </div>
                  )}
                </div>
              )}

              {tab === 'settings' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <form onSubmit={handleSaveProfile} className="liquid-glass rounded-3xl p-6 space-y-4">
                    <h2 className="text-lg font-display font-bold text-slate-950 dark:text-white">
                      Profile Settings
                    </h2>

                    {profileMsg && (
                      <p
                        className={`rounded-2xl px-3.5 py-2.5 text-xs ${
                          profileMsg.startsWith('Error')
                            ? 'bg-rose-500/10 text-rose-500'
                            : 'bg-emerald-500/10 text-emerald-500'
                        }`}
                      >
                        {profileMsg}
                      </p>
                    )}

                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                        Profile Picture (PNG/JPG/WebP, max 5MB)
                      </label>
                      <label className="inline-flex min-h-[42px] items-center gap-2 rounded-2xl liquid-btn-glass px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                        <Upload className="h-4 w-4 text-[#8B5CF6]" />
                        <span>{uploadingAvatar ? 'Uploading...' : 'Upload Profile Picture'}</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="sr-only"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleAvatarUpload(file);
                          }}
                        />
                      </label>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full min-h-[42px] rounded-2xl liquid-input px-3.5 py-2 text-sm text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        eFootball Username
                      </label>
                      <input
                        type="text"
                        required
                        value={efootballUsername}
                        onChange={(e) => setEfootballUsername(e.target.value)}
                        className="w-full min-h-[42px] rounded-2xl liquid-input px-3.5 py-2 text-sm text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        eFootball User ID
                      </label>
                      <input
                        type="text"
                        required
                        value={efootballUserId}
                        onChange={(e) => setEfootballUserId(e.target.value)}
                        className="w-full min-h-[42px] rounded-2xl liquid-input px-3.5 py-2 font-mono text-sm text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full min-h-[42px] rounded-2xl liquid-input px-3.5 py-2 text-sm text-slate-900 dark:text-white"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="min-h-[44px] rounded-2xl liquid-btn-primary px-6 py-2.5 text-sm font-semibold text-white cursor-pointer"
                    >
                      {savingProfile ? 'Saving...' : 'Save Profile'}
                    </button>
                  </form>

                  <form
                    onSubmit={handlePasswordChange}
                    className="liquid-glass rounded-3xl p-6 space-y-4 h-fit"
                  >
                    <h2 className="text-lg font-display font-bold text-slate-950 dark:text-white">
                      Change Password
                    </h2>

                    {passwordMsg && (
                      <p
                        className={`rounded-2xl px-3.5 py-2.5 text-xs ${
                          passwordMsg.startsWith('Error')
                            ? 'bg-rose-500/10 text-rose-500'
                            : 'bg-emerald-500/10 text-emerald-500'
                        }`}
                      >
                        {passwordMsg}
                      </p>
                    )}

                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        New Password
                      </label>
                      <input
                        type="password"
                        required
                        minLength={8}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full min-h-[42px] rounded-2xl liquid-input px-3.5 py-2 text-sm text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        required
                        minLength={8}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full min-h-[42px] rounded-2xl liquid-input px-3.5 py-2 text-sm text-slate-900 dark:text-white"
                      />
                    </div>

                    <button
                      type="submit"
                      className="min-h-[44px] rounded-2xl liquid-btn-primary px-6 py-2.5 text-sm font-semibold text-white cursor-pointer"
                    >
                      Update Password
                    </button>
                  </form>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
