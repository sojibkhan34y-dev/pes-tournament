import { useMemo } from 'react';
import { buildSandboxedAdSrcDoc } from '@/src/lib/adSecurity';

export type AdSandboxMode = 'live' | 'static-preview' | 'sandbox-preview';

interface SandboxedAdFrameProps {
  adCode: string;
  title: string;
  mode?: AdSandboxMode;
  heightClass?: string;
}

/**
 * Renders untrusted third-party ad HTML/JS/iframe code inside a strictly isolated
 * opaque-origin iframe (`allow-same-origin` and `allow-top-navigation` are NEVER granted).
 */
export function SandboxedAdFrame({
  adCode,
  title,
  mode = 'live',
  heightClass = 'min-h-[90px] h-[110px]',
}: SandboxedAdFrameProps) {
  const srcDoc = useMemo(() => buildSandboxedAdSrcDoc(adCode), [adCode]);

  const sandboxPermissions =
    mode === 'static-preview'
      ? ''
      : mode === 'sandbox-preview'
      ? 'allow-scripts'
      : 'allow-scripts allow-popups allow-popups-to-escape-sandbox';

  return (
    <div className={`relative z-[1] w-full overflow-hidden rounded-xl ${heightClass}`}>
      <iframe
        title={title}
        srcDoc={srcDoc}
        sandbox={sandboxPermissions}
        referrerPolicy="no-referrer"
        loading="lazy"
        scrolling="no"
        className="h-full w-full border-0 bg-transparent"
      />
    </div>
  );
}
