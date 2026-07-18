import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { createEmbeddedPaneUrl, getAppliedHostTheme, getHostThemeLabel } from '@/utils/host-theme';

async function copyText(text: string): Promise<void> {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch (error) {
      console.warn('[Overture] Async clipboard write failed, falling back to selection copy:', error);
    }
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  let didCopy = false;

  try {
    document.body.appendChild(textarea);
    textarea.select();
    didCopy = document.execCommand('copy');
  } finally {
    textarea.remove();
  }

  if (!didCopy) {
    throw new Error('Fallback clipboard copy failed');
  }
}

export function Footer() {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const hostTheme = getAppliedHostTheme();
  const hostThemeLabel = getHostThemeLabel(hostTheme);
  const copyLabel = copyStatus === 'copied'
    ? 'Copied'
    : copyStatus === 'failed'
      ? 'Copy failed'
      : 'Copy pane URL';

  useEffect(() => {
    if (copyStatus === 'idle') {
      return undefined;
    }

    const timer = window.setTimeout(() => setCopyStatus('idle'), 1800);
    return () => window.clearTimeout(timer);
  }, [copyStatus]);

  const handleCopyPaneUrl = async () => {
    const paneUrl = createEmbeddedPaneUrl(hostTheme);

    try {
      await copyText(paneUrl);
      setCopyStatus('copied');
    } catch (error) {
      console.error('[Overture] Failed to copy embedded pane URL:', error);
      setCopyStatus('failed');
    }
  };

  return (
    <footer className="h-10 border-t border-border bg-surface/30 flex items-center justify-between gap-3 px-3 sm:px-4">
      <div className="min-w-0 text-xs text-text-muted flex items-center gap-3 sm:gap-4">
        <span className="shrink-0">
          Built by{' '}
          <a
            href="https://trysixth.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent-blue hover:text-accent-blue/80 transition-colors"
          >
            Sixth
          </a>
          {' · with ❤️ · '}
          <a
            href="https://github.com/SixHq/Overture"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent-green hover:text-accent-green/80 transition-colors"
          >
            Open Source
          </a>
        </span>
        <span className="hidden truncate text-text-muted/70 lg:inline">
          Try out Overture on{' '}
          <a
            href="https://marketplace.visualstudio.com/items?itemName=Sixth.sixth-ai"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent-purple hover:text-accent-purple/80 transition-colors font-medium"
          >
            Sixth
          </a>
          {' '}with VS Code for a more optimized workflow
        </span>
        {hostTheme !== 'overture' && (
          <>
            <span className="shrink-0 rounded-full border border-border bg-surface-raised px-2 py-0.5 text-text-secondary">
              Styled for {hostThemeLabel}
            </span>
            <button
              type="button"
              onClick={handleCopyPaneUrl}
              className="inline-flex shrink-0 items-center justify-center rounded-full border border-border bg-surface-raised p-1.5 text-text-secondary transition-colors hover:border-border-subtle hover:bg-surface-overlay hover:text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-blue/50 md:hidden"
              aria-label={`${copyLabel} for ${hostThemeLabel}`}
              title={`Copy ${hostThemeLabel} pane URL`}
            >
              {copyStatus === 'copied' ? (
                <Check className="h-3.5 w-3.5 text-accent-green" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={handleCopyPaneUrl}
              className="hidden shrink-0 items-center gap-1.5 rounded-full border border-border bg-surface-raised px-2 py-0.5 text-text-secondary transition-colors hover:border-border-subtle hover:bg-surface-overlay hover:text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-blue/50 md:inline-flex"
              title={`Copy ${hostThemeLabel} pane URL`}
            >
              {copyStatus === 'copied' ? (
                <Check className="h-3 w-3 text-accent-green" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
              {copyLabel}
            </button>
          </>
        )}
      </div>

      <div className="hidden shrink-0 text-xs text-text-muted sm:block">
        Press <kbd className="px-1.5 py-0.5 bg-surface rounded text-text-secondary font-mono">?</kbd> for shortcuts
      </div>
    </footer>
  );
}
