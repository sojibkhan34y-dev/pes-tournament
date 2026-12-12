import React from 'react';
import { Navbar } from '@/src/components/Navbar';
import { Footer } from '@/src/components/Footer';
import { BrandLogo } from '@/src/components/BrandLogo';
import { AdSlot } from '@/src/components/AdSlot';
import { Settings3D } from '@/src/components/Icons3D';
import { useSite } from '@/src/contexts/SiteContext';
import { useAuth } from '@/src/contexts/AuthContext';

export function Layout({ children }: { children: React.ReactNode }) {
  const { website } = useSite();
  const { isAdmin } = useAuth();

  if (website.maintenance_mode && !isAdmin) {
    return (
      <div className="relative min-h-dvh flex flex-col items-center justify-center bg-[#F2F5FA] dark:bg-[#060913] px-4 sm:px-6 text-center overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden"
        >
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 h-96 w-96 rounded-full bg-[#8B5CF6]/20 blur-3xl" />
          <div className="absolute bottom-0 right-1/4 h-80 w-80 rounded-full bg-[#3B82F6]/15 blur-3xl" />
        </div>
        <div className="relative z-10 flex flex-col items-center">
          <BrandLogo sizeClass="h-14 w-auto" />
          <div className="mt-8 max-w-md liquid-glass-elevated rounded-3xl p-8">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl liquid-glass-subtle">
              <Settings3D className="h-8 w-8" />
            </div>
            <h1 className="mt-5 text-2xl font-display font-bold text-slate-900 dark:text-white">
              Scheduled Maintenance
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {website.website_name} is undergoing scheduled platform updates. Please check back shortly.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-dvh flex flex-col bg-[#F2F5FA] text-slate-900 dark:bg-[#060913] dark:text-white pb-[env(safe-area-inset-bottom)]">
      {/* Ambient Apple Liquid Glass atmospheric backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div className="absolute -top-40 -left-24 h-[34rem] w-[34rem] rounded-full bg-[#8B5CF6]/14 dark:bg-[#8B5CF6]/20 blur-[110px]" />
        <div className="absolute top-[22%] -right-28 h-[30rem] w-[30rem] rounded-full bg-[#3B82F6]/12 dark:bg-[#3B82F6]/16 blur-[110px]" />
        <div className="absolute -bottom-40 left-1/3 h-[28rem] w-[28rem] rounded-full bg-indigo-400/10 dark:bg-sky-500/10 blur-[110px]" />
      </div>

      <div className="relative z-10 flex min-h-dvh flex-col">
        <Navbar />
        <AdSlot
          placement="below_navigation"
          className="mx-auto w-full max-w-7xl px-3 pt-3 sm:px-6 lg:px-8"
        />
        <main className="flex-1 min-w-0">{children}</main>
        <AdSlot
          placement="responsive_mobile"
          className="mx-auto w-full max-w-7xl px-3 pt-4"
        />
        <AdSlot
          placement="responsive_desktop"
          className="mx-auto w-full max-w-7xl px-6 pt-4 lg:px-8"
        />
        <AdSlot
          placement="footer"
          className="mx-auto w-full max-w-7xl px-3 pt-4 sm:px-6 lg:px-8"
        />
        <Footer />
      </div>
    </div>
  );
}
