import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { BrandLogo } from '@/src/components/BrandLogo';
import { SupabaseNotice } from '@/src/components/SupabaseNotice';
import { useAuth } from '@/src/contexts/AuthContext';

export function ForgotPasswordPage() {
  const { sendPasswordReset, isConfigured } = useAuth();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const { error: err } = await sendPasswordReset(email);
    setSubmitting(false);
    if (err) {
      setError(err);
      return;
    }
    setSent(true);
  };

  return (
    <div className="mx-auto flex w-full max-w-[min(100%,27rem)] min-h-[calc(100dvh-11rem)] flex-col px-4 pt-5 pb-8 sm:px-6 sm:pt-8 sm:pb-12">
      <div className="my-auto w-full scroll-mt-24 liquid-glass-elevated rounded-2xl sm:rounded-3xl p-4 sm:p-7">
        <div className="flex flex-col items-center text-center">
          <div className="rounded-2xl liquid-glass-subtle p-2 sm:p-2.5">
            <BrandLogo sizeClass="h-10 sm:h-12 w-auto" showWordmark={false} />
          </div>
          <h1 className="mt-3 sm:mt-4 text-[clamp(1.25rem,4vw,1.5rem)] leading-tight font-display font-bold text-slate-950 dark:text-white">
            Reset Password
          </h1>
          <p className="mt-1 max-w-sm text-[clamp(0.8125rem,2.2vw,0.875rem)] leading-relaxed text-slate-600 dark:text-slate-300">
            Enter your account email to receive a password recovery link.
          </p>
        </div>

        <div className="mt-3.5 sm:mt-4">
          <SupabaseNotice context="password recovery" compact />
        </div>

        {error && (
          <div className="mt-3.5 rounded-xl sm:rounded-2xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-500">
            {error}
          </div>
        )}

        {sent ? (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl sm:rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-sm text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <span>Password reset instructions have been sent to {email}.</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 sm:mt-5 space-y-3.5">
            <div className="min-w-0">
              <label
                htmlFor="forgot-email"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                Email Address
              </label>
              <input
                id="forgot-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="player@example.com"
                className="w-full min-h-[42px] sm:min-h-[44px] rounded-xl sm:rounded-2xl liquid-input px-3.5 py-2 text-base sm:text-sm text-slate-900 dark:text-white"
              />
            </div>
            <button
              type="submit"
              disabled={submitting || !isConfigured}
              className="w-full min-h-[44px] rounded-xl sm:rounded-2xl liquid-btn-primary disabled:opacity-50 py-2.5 text-sm font-semibold text-white cursor-pointer"
            >
              {submitting ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
        )}

        <p className="mt-4 sm:mt-5 text-center text-xs sm:text-sm text-slate-600 dark:text-slate-300">
          <Link to="/login" className="font-semibold text-[#8B5CF6] hover:text-[#7C3AED]">
            Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
