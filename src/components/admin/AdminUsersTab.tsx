import { useState } from 'react';
import { Search } from 'lucide-react';
import { supabase } from '@/src/lib/supabase';
import type { Profile, UserRole, UserRoleRow } from '@/src/types/database';

interface AdminUsersTabProps {
  users: Profile[];
  roles: UserRoleRow[];
  currentUserId: string;
  onRefresh: () => Promise<void>;
}

export function AdminUsersTab({ users, roles, currentUserId, onRefresh }: AdminUsersTabProps) {
  const [query, setQuery] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const roleMap = new Map(roles.map((r) => [r.user_id, r.role]));

  const filtered = users.filter((u) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      u.full_name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.efootball_username.toLowerCase().includes(q) ||
      u.efootball_user_id.toLowerCase().includes(q)
    );
  });

  const handleToggleSuspend = async (u: Profile) => {
    if (!supabase || u.id === currentUserId) return;
    setBusyId(u.id);
    setMessage(null);
    const { error } = await supabase
      .from('profiles')
      .update({ is_suspended: !u.is_suspended })
      .eq('id', u.id);
    setBusyId(null);
    if (error) {
      setMessage(`Error: ${error.message}`);
    } else {
      setMessage(
        `${u.efootball_username} has been ${u.is_suspended ? 'reactivated' : 'suspended'}.`
      );
      await onRefresh();
    }
  };

  const handleRoleChange = async (userId: string, newRole: UserRole) => {
    if (!supabase || userId === currentUserId) return;
    setBusyId(userId);
    setMessage(null);
    const { error } = await supabase
      .from('user_roles')
      .upsert(
        { user_id: userId, role: newRole, assigned_by: currentUserId },
        { onConflict: 'user_id' }
      );
    setBusyId(null);
    if (error) {
      setMessage(`Error: ${error.message}`);
    } else {
      setMessage(`Role updated to ${newRole}.`);
      await onRefresh();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="text-lg font-display font-bold text-slate-950 dark:text-white">
          User Management ({users.length})
        </h2>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email, eFootball ID..."
            className="w-full min-h-[40px] rounded-2xl liquid-input py-2 pl-10 pr-3 text-xs text-slate-900 dark:text-white"
          />
        </div>
      </div>

      {message && (
        <div className="liquid-glass rounded-2xl border-[#3B82F6]/30 bg-[#3B82F6]/10 px-4 py-2.5 text-xs text-slate-800 dark:text-slate-200">
          {message}
        </div>
      )}

      <div className="liquid-glass overflow-hidden rounded-3xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200/70 dark:border-white/10 text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3.5 font-medium">Player</th>
                <th className="px-4 py-3.5 font-medium">eFootball ID</th>
                <th className="px-4 py-3.5 font-medium">Email</th>
                <th className="px-4 py-3.5 font-medium">Role</th>
                <th className="px-4 py-3.5 font-medium">Status</th>
                <th className="px-4 py-3.5 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/50 dark:divide-white/5">
              {filtered.map((u) => {
                const role = roleMap.get(u.id) || 'player';
                const isSelf = u.id === currentUserId;
                return (
                  <tr key={u.id} className="hover:bg-white/40 dark:hover:bg-white/[0.03]">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {u.efootball_username}
                      </p>
                      <p className="text-slate-500">{u.full_name}</p>
                    </td>
                    <td className="px-4 py-3.5 font-mono">{u.efootball_user_id}</td>
                    <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">{u.email}</td>
                    <td className="px-4 py-3.5">
                      <select
                        disabled={isSelf || busyId === u.id}
                        value={role}
                        onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole)}
                        aria-label={`Role for ${u.full_name}`}
                        className="rounded-xl liquid-input px-2.5 py-1.5 text-xs font-medium disabled:opacity-50"
                      >
                        <option value="player">player</option>
                        <option value="moderator">moderator</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="px-4 py-3.5 font-semibold">
                      {u.is_suspended ? (
                        <span className="text-rose-500">Suspended</span>
                      ) : (
                        <span className="text-emerald-500">Active</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        disabled={isSelf || busyId === u.id}
                        onClick={() => handleToggleSuspend(u)}
                        className="rounded-xl liquid-btn-glass px-3 py-1.5 font-semibold disabled:opacity-40 cursor-pointer"
                      >
                        {u.is_suspended ? 'Reactivate' : 'Suspend'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
