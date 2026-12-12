import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  LogOut,
  Menu,
  Monitor,
  Moon,
  Sun,
  User as UserIcon,
  X,
} from 'lucide-react';
import { BrandLogo } from '@/src/components/BrandLogo';
import { Dashboard3D, Shield3D } from '@/src/components/Icons3D';
import { useAuth } from '@/src/contexts/AuthContext';
import { useTheme } from '@/src/contexts/ThemeContext';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/tournaments', label: 'Tournaments' },
  { to: '/matches', label: 'Matches' },
  { to: '/leaderboard', label: 'Leaderboard' },
  { to: '/rules', label: 'Rules' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const { user, profile, isAdmin, signOut } = useAuth();
  const { preference, resolvedTheme, cycleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const handleSignOut = async () => {
    setMenuOpen(false);
    setMobileOpen(false);
    await signOut();
    navigate('/');
  };

  const ThemeIcon = preference === 'system' ? Monitor : resolvedTheme === 'dark' ? Moon : Sun;
  const themeLabel =
    preference === 'system' ? 'System' : resolvedTheme === 'dark' ? 'Dark' : 'Light';

  return (
    <header className="sticky top-0 z-40 px-2.5 pt-[max(0.5rem,env(safe-area-inset-top))] sm:px-4 sm:pt-3">
      <div className="mx-auto w-full max-w-7xl liquid-glass-nav rounded-2xl px-2.5 sm:px-5">
        <div className="flex min-h-[3.5rem] sm:min-h-[4rem] items-center justify-between gap-1.5 sm:gap-4 min-w-0">
          {/* Brand Zone — preserves exact official PNG logo proportions */}
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center min-w-0 shrink rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6]"
          >
            <BrandLogo
              sizeClass="h-7 sm:h-9 w-auto"
              wordmarkClassName="text-[15px] sm:text-lg font-display font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap truncate"
            />
          </Link>

          {/* Desktop Liquid Glass Segmented Nav */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-1 rounded-xl liquid-segment p-1"
          >
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `rounded-lg px-3.5 py-1.5 text-[13px] font-medium transition-all whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'liquid-glass-elevated text-slate-950 dark:text-white font-semibold'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={cycleTheme}
              aria-label={`Theme: ${themeLabel}. Click to switch`}
              title={`Theme: ${themeLabel}`}
              className="inline-flex min-h-[38px] sm:min-h-[40px] items-center justify-center gap-1.5 rounded-xl liquid-btn-glass px-2.5 sm:px-3 text-xs font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ThemeIcon className="h-4 w-4 text-[#8B5CF6]" />
              <span className="hidden sm:inline">{themeLabel}</span>
            </button>

            {user ? (
              <div className="relative hidden sm:block">
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  className="inline-flex h-10 items-center gap-2 rounded-xl liquid-btn-glass px-3 text-sm font-medium text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {profile?.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt={profile.full_name}
                      referrerPolicy="no-referrer"
                      className="h-6 w-6 rounded-full object-cover ring-1 ring-white/30"
                    />
                  ) : (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#3B82F6] text-white">
                      <UserIcon className="h-3.5 w-3.5" />
                    </span>
                  )}
                  <span className="max-w-[120px] truncate text-xs font-semibold">
                    {profile?.efootball_username || profile?.full_name || 'Player'}
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-slate-400 transition-transform ${
                      menuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {menuOpen && (
                  <div
                    onMouseLeave={() => setMenuOpen(false)}
                    className="absolute right-0 mt-2.5 w-60 rounded-2xl liquid-glass-elevated p-2 z-50"
                  >
                    <div className="px-3 py-2.5 border-b border-slate-200/60 dark:border-white/10">
                      <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                        {profile?.full_name || user.email}
                      </p>
                      <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        ID: {profile?.efootball_user_id || 'Unset'}
                      </p>
                    </div>
                    <Link
                      to="/dashboard"
                      onClick={() => setMenuOpen(false)}
                      className="mt-1.5 flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-white/60 dark:hover:bg-white/10 transition-colors"
                    >
                      <Dashboard3D className="h-5 w-5" />
                      <span>Player Dashboard</span>
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#8B5CF6] hover:bg-[#8B5CF6]/10 transition-colors"
                      >
                        <Shield3D className="h-5 w-5" />
                        <span>Admin Panel</span>
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 cursor-pointer transition-colors"
                    >
                      <LogOut className="h-4 w-4 ml-0.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2 shrink-0">
                <Link
                  to="/login"
                  className="inline-flex h-10 items-center rounded-xl liquid-btn-glass px-3.5 text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="inline-flex h-10 items-center rounded-xl liquid-btn-primary px-4 text-xs font-semibold text-white whitespace-nowrap shrink-0"
                >
                  Register
                </Link>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              className="inline-flex min-h-[38px] min-w-[38px] sm:min-h-[40px] sm:min-w-[40px] items-center justify-center rounded-xl liquid-btn-glass text-slate-700 dark:text-slate-200 lg:hidden cursor-pointer"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Liquid Glass Drawer */}
      {mobileOpen && (
        <div className="mx-auto mt-2 max-w-7xl max-h-[calc(100dvh-5rem)] overflow-y-auto liquid-glass-elevated rounded-2xl p-3 lg:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex min-h-[44px] items-center rounded-xl px-3.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'liquid-glass text-[#8B5CF6] font-semibold'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-white/40 dark:hover:bg-white/5'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-3 pt-3 border-t border-slate-200/70 dark:border-white/10 flex flex-col gap-2">
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl liquid-btn-glass text-slate-900 dark:text-white font-semibold text-sm"
                >
                  <Dashboard3D className="h-5 w-5" />
                  <span>Player Dashboard</span>
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl liquid-btn-primary text-white font-semibold text-sm"
                  >
                    <Shield3D className="h-5 w-5" />
                    <span>Admin Panel</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 font-semibold text-sm cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center justify-center rounded-xl liquid-btn-glass text-sm font-semibold text-slate-900 dark:text-white"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center justify-center rounded-xl liquid-btn-primary text-sm font-semibold text-white"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
