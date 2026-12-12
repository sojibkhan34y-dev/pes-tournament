import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/src/lib/supabase';
import { useAuth } from '@/src/contexts/AuthContext';
import { useSite } from '@/src/contexts/SiteContext';
import {
  AdCampaign3D,
  CreditCard3D,
  Dashboard3D,
  MatchBall3D,
  Megaphone3D,
  Palette3D,
  Settings3D,
  Shield3D,
  Trophy3D,
  Users3D,
} from '@/src/components/Icons3D';
import { AdminUsersTab } from '@/src/components/admin/AdminUsersTab';
import { AdminTournamentsTab } from '@/src/components/admin/AdminTournamentsTab';
import { AdminPaymentsTab } from '@/src/components/admin/AdminPaymentsTab';
import { AdminMatchesTab } from '@/src/components/admin/AdminMatchesTab';
import { AdminAnnouncementsTab } from '@/src/components/admin/AdminAnnouncementsTab';
import { AdminAdManagerTab } from '@/src/components/admin/AdminAdManagerTab';
import { AdminBrandingTab } from '@/src/components/admin/AdminBrandingTab';
import { AdminSettingsTab } from '@/src/components/admin/AdminSettingsTab';
import type {
  Announcement,
  AuditLog,
  Match,
  Payment,
  PaymentMethod,
  Profile,
  Tournament,
  TournamentRegistration,
  UserRoleRow,
} from '@/src/types/database';

type AdminTab =
  | 'overview'
  | 'users'
  | 'tournaments'
  | 'payments'
  | 'matches'
  | 'announcements'
  | 'ads'
  | 'branding'
  | 'settings';

export function AdminPage() {
  const { user } = useAuth();
  const { website } = useSite();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(true);

  const [users, setUsers] = useState<Profile[]>([]);
  const [roles, setRoles] = useState<UserRoleRow[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [registrations, setRegistrations] = useState<TournamentRegistration[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  const loadAll = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const client = supabase;

    const [uRes, rRes, tRes, regRes, pRes, pmRes, mRes, aRes, logRes] = await Promise.all([
      client.from('profiles').select('*').order('created_at', { ascending: false }),
      client.from('user_roles').select('*'),
      client.from('tournaments').select('*').order('created_at', { ascending: false }),
      client
        .from('tournament_registrations')
        .select(
          '*, tournament:tournaments(id,name), profile:profiles!tournament_registrations_user_id_fkey(id,full_name,efootball_username,efootball_user_id)'
        )
        .order('created_at', { ascending: false }),
      client
        .from('payments')
        .select(
          '*, tournament:tournaments(id,name), profile:profiles!payments_user_id_fkey(id,full_name,efootball_username,efootball_user_id)'
        )
        .order('created_at', { ascending: false }),
      client.from('payment_methods').select('*').order('sort_order', { ascending: true }),
      client
        .from('matches')
        .select(
          '*, tournament:tournaments(id,name), player1:profiles!matches_player1_id_fkey(id,full_name,efootball_username), player2:profiles!matches_player2_id_fkey(id,full_name,efootball_username)'
        )
        .order('created_at', { ascending: false }),
      client.from('announcements').select('*').order('created_at', { ascending: false }),
      client
        .from('audit_logs')
        .select('*, actor:profiles!audit_logs_actor_id_fkey(id,full_name,efootball_username)')
        .order('created_at', { ascending: false })
        .limit(20),
    ]);

    setUsers((uRes.data as Profile[]) || []);
    setRoles((rRes.data as UserRoleRow[]) || []);
    setTournaments((tRes.data as Tournament[]) || []);
    setRegistrations((regRes.data as TournamentRegistration[]) || []);
    setPayments((pRes.data as Payment[]) || []);
    setPaymentMethods((pmRes.data as PaymentMethod[]) || []);
    setMatches((mRes.data as Match[]) || []);
    setAnnouncements((aRes.data as Announcement[]) || []);
    setAuditLogs((logRes.data as AuditLog[]) || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const activeTournaments = tournaments.filter(
    (t) => t.status === 'Registration Open' || t.status === 'Ongoing'
  ).length;
  const pendingRegs = registrations.filter((r) => r.status === 'pending_verification').length;
  const pendingPayments = payments.filter((p) => p.status === 'pending').length;
  const completedMatches = matches.filter((m) => m.status === 'completed').length;
  const approvedRevenue = payments
    .filter((p) => p.status === 'approved')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  const currency = website.default_currency || 'BDT';

  const navItems: {
    id: AdminTab;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'overview', label: 'Overview', Icon: Dashboard3D },
    { id: 'users', label: 'Users', Icon: Users3D },
    { id: 'tournaments', label: 'Tournaments', Icon: Trophy3D },
    { id: 'payments', label: `Payments (${pendingPayments})`, Icon: CreditCard3D },
    { id: 'matches', label: 'Matches', Icon: MatchBall3D },
    { id: 'announcements', label: 'Announcements', Icon: Megaphone3D },
    { id: 'ads', label: 'Ad Manager', Icon: AdCampaign3D },
    { id: 'branding', label: 'Branding CMS', Icon: Palette3D },
    { id: 'settings', label: 'Settings', Icon: Settings3D },
  ];

  return (
    <div className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-8 lg:px-8 space-y-6">
      <div className="liquid-glass-elevated rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl liquid-glass-subtle shrink-0">
            <Shield3D className="h-7 w-7" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#8B5CF6]">
              Administrator Console
            </p>
            <h1 className="text-xl sm:text-3xl font-display font-bold text-slate-950 dark:text-white">
              {website.website_name} Management
            </h1>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-3">
          {/* Mobile Horizontal Liquid Glass Track */}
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
            aria-label="Admin sections"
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
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                    <div className="liquid-glass rounded-2xl p-4 sm:p-5">
                      <p className="text-xs text-slate-500 dark:text-slate-400">Total Users</p>
                      <p className="mt-1.5 text-2xl font-display font-bold font-mono tabular-nums">
                        {users.length}
                      </p>
                    </div>
                    <div className="liquid-glass rounded-2xl p-4 sm:p-5">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Total Tournaments
                      </p>
                      <p className="mt-1.5 text-2xl font-display font-bold font-mono tabular-nums">
                        {tournaments.length}
                      </p>
                    </div>
                    <div className="liquid-glass rounded-2xl p-4 sm:p-5">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Active Tournaments
                      </p>
                      <p className="mt-1.5 text-2xl font-display font-bold font-mono tabular-nums text-[#3B82F6]">
                        {activeTournaments}
                      </p>
                    </div>
                    <div className="liquid-glass rounded-2xl p-4 sm:p-5">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Pending Registrations
                      </p>
                      <p className="mt-1.5 text-2xl font-display font-bold font-mono tabular-nums text-amber-500">
                        {pendingRegs}
                      </p>
                    </div>
                    <div className="liquid-glass rounded-2xl p-4 sm:p-5">
                      <p className="text-xs text-slate-500 dark:text-slate-400">Pending Payments</p>
                      <p className="mt-1.5 text-2xl font-display font-bold font-mono tabular-nums text-amber-500">
                        {pendingPayments}
                      </p>
                    </div>
                    <div className="liquid-glass rounded-2xl p-4 sm:p-5">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Completed Matches
                      </p>
                      <p className="mt-1.5 text-2xl font-display font-bold font-mono tabular-nums">
                        {completedMatches}
                      </p>
                    </div>
                    <div className="col-span-2 liquid-glass rounded-2xl p-4 sm:p-5">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Total Approved Entry Fees
                      </p>
                      <p className="mt-1.5 text-2xl font-display font-bold font-mono tabular-nums text-emerald-500">
                        {approvedRevenue} {currency}
                      </p>
                    </div>
                  </div>

                  <div className="liquid-glass rounded-3xl p-6 space-y-4">
                    <h2 className="text-base font-display font-bold text-slate-950 dark:text-white">
                      Recent Admin Activities
                    </h2>
                    {auditLogs.length > 0 ? (
                      <div className="divide-y divide-slate-200/60 dark:divide-white/5 text-xs">
                        {auditLogs.map((log) => (
                          <div
                            key={log.id}
                            className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                          >
                            <div>
                              <span className="font-semibold text-slate-900 dark:text-white">
                                {log.actor?.efootball_username || 'Admin'}
                              </span>{' '}
                              <span className="text-slate-500">performed</span>{' '}
                              <span className="font-mono text-[#8B5CF6]">{log.action}</span>{' '}
                              <span className="text-slate-500">on {log.entity_type}</span>
                            </div>
                            <span className="text-slate-400 shrink-0">
                              {new Date(log.created_at).toLocaleString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">No audit activity logged yet.</p>
                    )}
                  </div>
                </div>
              )}

              {tab === 'users' && user && (
                <AdminUsersTab
                  users={users}
                  roles={roles}
                  currentUserId={user.id}
                  onRefresh={loadAll}
                />
              )}

              {tab === 'tournaments' && user && (
                <AdminTournamentsTab
                  tournaments={tournaments}
                  currentUserId={user.id}
                  onRefresh={loadAll}
                />
              )}

              {tab === 'payments' && (
                <AdminPaymentsTab
                  payments={payments}
                  registrations={registrations}
                  paymentMethods={paymentMethods}
                  onRefresh={loadAll}
                />
              )}

              {tab === 'matches' && (
                <AdminMatchesTab
                  matches={matches}
                  tournaments={tournaments}
                  users={users}
                  onRefresh={loadAll}
                />
              )}

              {tab === 'announcements' && user && (
                <AdminAnnouncementsTab
                  announcements={announcements}
                  currentUserId={user.id}
                  onRefresh={loadAll}
                />
              )}

              {tab === 'ads' && user && (
                <AdminAdManagerTab currentUserId={user.id} onRefresh={loadAll} />
              )}

              {tab === 'branding' && <AdminBrandingTab />}

              {tab === 'settings' && <AdminSettingsTab />}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
