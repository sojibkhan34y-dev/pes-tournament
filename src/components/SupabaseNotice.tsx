import { Shield3D } from '@/src/components/Icons3D';
import { isSupabaseConfigured } from '@/src/lib/supabase';

interface SupabaseNoticeProps {
  context?: string;
  compact?: boolean;
}

export function SupabaseNotice({
  context = 'live data & authentication',
  compact = false,
}: SupabaseNoticeProps) {
  if (isSupabaseConfigured) return null;

  return (
    <div
      role="status"
      className={`liquid-glass rounded-2xl border-amber-500/30 bg-amber-500/[0.08] text-amber-950 dark:text-amber-100 ${
        compact ? 'px-3.5 py-2.5 sm:px-4 sm:py-3 text-xs' : 'p-4 sm:p-5 text-sm'
      }`}
    >
      <div className="flex items-start gap-2.5 sm:gap-3">
        <Shield3D className={`${compact ? 'h-5 w-5' : 'h-6 w-6'} mt-0.5 shrink-0`} />
        <div className="space-y-1 min-w-0">
          <p className="font-semibold leading-snug">
            Supabase Configuration Required for {context}
          </p>
          <p className="text-amber-900/85 dark:text-amber-100/80 leading-relaxed break-words">
            Set{' '}
            <code className="font-mono text-[11px] sm:text-xs px-1.5 py-0.5 rounded-md bg-amber-500/15 break-all">
              VITE_SUPABASE_URL
            </code>{' '}
            and{' '}
            <code className="font-mono text-[11px] sm:text-xs px-1.5 py-0.5 rounded-md bg-amber-500/15 break-all">
              VITE_SUPABASE_ANON_KEY
            </code>{' '}
            in your environment to load genuine records, player accounts, and storage uploads.
          </p>
        </div>
      </div>
    </div>
  );
}
