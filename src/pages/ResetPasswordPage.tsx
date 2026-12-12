import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BrandLogo } from '@/src/components/BrandLogo';
import { Lock3D } from '@/src/components/Icons3D';
import { useAuth } from '@/src/contexts/AuthContext';

export function ResetPasswordPage() {
  const { updatePassword } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    const { error: err } = await updatePassword(password);
    setSubmitting(false);
    if (err) {
      setError(err);
      return;
    }
    navigate('/dashboard', { replace: true });
  };

  return (
    <div className="mx-auto flex w-full max-w-[min(100%,27rem)] min-h-[calc(100dvh-11rem)] flex-col px-4 pt-5 pb-8 sm:px-6 sm:pt-8 sm:pb-12">
      <div className="my-auto w-full scroll-mt-24 liquid-glass-elevated rounded-2xl sm:rounded-3xl p-4 sm:p-7">
        <div className="flex flex-col items-center text-center">
          <div className="flex items-center gap-2.5 rounded-2xl liquid-glass-subtle p-2 sm:p-2.5">
            <BrandLogo sizeClass="h-10 sm:h-11 w-auto" showWordmark={false} />
            <Lock3D className="h-6 w-6 sm:h-7 sm:w-7" />
          </div>
          <h1 className="mt-3 sm:mt-4 text-[clamp(1.25rem,4vw,1.5rem)] leading-tight font-display font-bold text-slate-950 dark:text-white">
            Set New Password
          </h1>
        </div>
        {error && (
          <div className="mt-3.5 rounded-xl sm:rounded-2xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-500">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="mt-4 sm:mt-5 space-y-3.5">
          <div className="min-w-0">
            <label
              htmlFor="reset-password"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              New Password
            </label>
            <input
              id="reset-password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full min-h-[42px] sm:min-h-[44px] rounded-xl sm:rounded-2xl liquid-input px-3.5 py-2 text-base sm:text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div className="min-w-0">
            <label
              htmlFor="reset-confirm"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Confirm Password
            </label>
            <input
              id="reset-confirm"
              type="password"
              required
              minLength={8}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="w-full min-h-[42px] sm:min-h-[44px] rounded-xl sm:rounded-2xl liquid-input px-3.5 py-2 text-base sm:text-sm text-slate-900 dark:text-white"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[44px] rounded-xl sm:rounded-2xl liquid-btn-primary disabled:opacity-50 py-2.5 text-sm font-semibold text-white cursor-pointer"
          >
            {submitting ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
