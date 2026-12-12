import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Info } from 'lucide-react';
import { BrandLogo } from '@/src/components/BrandLogo';
import { SupabaseNotice } from '@/src/components/SupabaseNotice';
import { useAuth } from '@/src/contexts/AuthContext';

export function RegisterPage() {
  const { signUp, isConfigured } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [efootballUsername, setEfootballUsername] = useState('');
  const [efootballUserId, setEfootballUserId] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [googleNotice, setGoogleNotice] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (fullName.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (!efootballUsername.trim() || !efootballUserId.trim()) {
      setError('Your eFootball Username and eFootball User ID are required.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Password and Confirm Password do not match.');
      return;
    }

    setSubmitting(true);
    const result = await signUp({
      fullName,
      email,
      password,
      efootballUsername,
      efootballUserId,
      phone,
    });
    setSubmitting(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    if (result.needsEmailConfirmation) {
      setSuccess(
        'Account created. Please check your inbox and confirm your email address before signing in.'
      );
    } else {
      setSuccess('Account created and active. You can now access your Player Dashboard.');
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-[min(100%,33rem)] min-h-[calc(100dvh-11rem)] flex-col px-4 pt-5 pb-8 sm:px-6 sm:pt-8 sm:pb-12">
      <div className="my-auto w-full scroll-mt-24 liquid-glass-elevated rounded-2xl sm:rounded-3xl p-4 sm:p-7">
        <div className="flex flex-col items-center text-center">
          <div className="rounded-2xl liquid-glass-subtle p-2 sm:p-2.5">
            <BrandLogo sizeClass="h-10 sm:h-12 w-auto" showWordmark={false} />
          </div>
          <h1 className="mt-3 sm:mt-4 text-[clamp(1.25rem,4vw,1.5rem)] leading-tight font-display font-bold text-slate-950 dark:text-white">
            Create Player Account
          </h1>
          <p className="mt-1 max-w-sm text-[clamp(0.8125rem,2.2vw,0.875rem)] leading-relaxed text-slate-600 dark:text-slate-300">
            Register your official eFootball profile to join verified tournaments.
          </p>
        </div>

        <div className="mt-3.5 sm:mt-4">
          <SupabaseNotice context="account registration" compact />
        </div>

        {error && (
          <div className="mt-3.5 rounded-xl sm:rounded-2xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-600 dark:text-rose-300">
            {error}
          </div>
        )}

        {success && (
          <div className="mt-3.5 flex items-start gap-2.5 rounded-xl sm:rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <div>
              <p>{success}</p>
              <Link to="/login" className="mt-1 inline-block font-semibold underline">
                Go to Login
              </Link>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 sm:mt-5 space-y-3 sm:space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-3.5">
            <div className="min-w-0">
              <label
                htmlFor="reg-fullname"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                Full Name *
              </label>
              <input
                id="reg-fullname"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your Full Name"
                className="w-full min-h-[42px] rounded-xl sm:rounded-2xl liquid-input px-3.5 py-2 text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400"
              />
            </div>
            <div className="min-w-0">
              <label
                htmlFor="reg-email"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                Email Address *
              </label>
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="player@example.com"
                className="w-full min-h-[42px] rounded-xl sm:rounded-2xl liquid-input px-3.5 py-2 text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-3.5">
            <div className="min-w-0">
              <label
                htmlFor="reg-ef-username"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                eFootball Username *
              </label>
              <input
                id="reg-ef-username"
                type="text"
                required
                value={efootballUsername}
                onChange={(e) => setEfootballUsername(e.target.value)}
                placeholder="In-game Owner Name"
                className="w-full min-h-[42px] rounded-xl sm:rounded-2xl liquid-input px-3.5 py-2 text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400"
              />
            </div>
            <div className="min-w-0">
              <label
                htmlFor="reg-ef-id"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                eFootball User ID *
              </label>
              <input
                id="reg-ef-id"
                type="text"
                required
                value={efootballUserId}
                onChange={(e) => setEfootballUserId(e.target.value)}
                placeholder="ASAA-000-000-000"
                className="w-full min-h-[42px] rounded-xl sm:rounded-2xl liquid-input px-3.5 py-2 font-mono text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400"
              />
            </div>
          </div>

          <div className="min-w-0">
            <label
              htmlFor="reg-phone"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Phone Number (Optional)
            </label>
            <input
              id="reg-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+880 17XX-XXXXXX"
              className="w-full min-h-[42px] rounded-xl sm:rounded-2xl liquid-input px-3.5 py-2 text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-3.5">
            <div className="min-w-0">
              <label
                htmlFor="reg-password"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                Password *
              </label>
              <input
                id="reg-password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 8 characters"
                className="w-full min-h-[42px] rounded-xl sm:rounded-2xl liquid-input px-3.5 py-2 text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400"
              />
            </div>
            <div className="min-w-0">
              <label
                htmlFor="reg-confirm-password"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                Confirm Password *
              </label>
              <input
                id="reg-confirm-password"
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                className="w-full min-h-[42px] rounded-xl sm:rounded-2xl liquid-input px-3.5 py-2 text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || !isConfigured}
            className="w-full min-h-[44px] rounded-xl sm:rounded-2xl liquid-btn-primary disabled:opacity-50 py-2.5 text-sm font-semibold text-white cursor-pointer"
          >
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="my-4 sm:my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-200/70 dark:bg-white/10" />
          <span className="text-[11px] font-semibold tracking-wider text-slate-500 dark:text-slate-400 uppercase whitespace-nowrap">
            OR CONTINUE WITH
          </span>
          <div className="h-px flex-1 bg-slate-200/70 dark:bg-white/10" />
        </div>

        <button
          type="button"
          onClick={() => setGoogleNotice(true)}
          className="flex w-full min-h-[44px] items-center justify-center gap-2.5 rounded-xl sm:rounded-2xl liquid-btn-glass py-2.5 px-4 text-sm font-semibold text-slate-800 dark:text-slate-100 cursor-pointer"
        >
          <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
          <span>Continue with Google</span>
        </button>

        {googleNotice && (
          <div className="mt-3 flex items-start gap-2 rounded-xl sm:rounded-2xl border border-[#3B82F6]/30 bg-[#3B82F6]/10 px-3.5 py-2.5 text-xs text-slate-700 dark:text-slate-200">
            <Info className="h-4 w-4 shrink-0 mt-0.5 text-[#3B82F6]" />
            <span>
              Google Sign-In is prepared for Phase 2 and requires configuring Google OAuth inside
              Supabase Authentication. Use email and password registration for now.
            </span>
          </div>
        )}

        <p className="mt-4 sm:mt-5 text-center text-xs sm:text-sm text-slate-600 dark:text-slate-300">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-[#8B5CF6] hover:text-[#7C3AED]">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
