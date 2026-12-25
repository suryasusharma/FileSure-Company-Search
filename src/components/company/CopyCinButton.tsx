import { useEffect, useState } from 'react';
import { AlertCircle, Check, Copy } from 'lucide-react';

interface CopyCinButtonProps {
  readonly cin: string;
}

type CopyState = 'idle' | 'copied' | 'error';

/**
 * Keyboard-accessible button to copy an exact CIN to the clipboard.
 * Displays confirmation only on real clipboard success and handles failures gracefully.
 */
export function CopyCinButton({ cin }: CopyCinButtonProps) {
  const [copyState, setCopyState] = useState<CopyState>('idle');

  useEffect(() => {
    if (copyState === 'idle') return;
    const timer = window.setTimeout(() => {
      setCopyState('idle');
    }, 2000);
    return () => {
      window.clearTimeout(timer);
    };
  }, [copyState]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(cin);
      setCopyState('copied');
    } catch {
      setCopyState('error');
    }
  };

  const label =
    copyState === 'copied'
      ? `Copied CIN ${cin}`
      : copyState === 'error'
        ? `Could not copy CIN ${cin}`
        : `Copy CIN ${cin}`;

  return (
    <span className="inline-flex items-center gap-1">
      <button
        type="button"
        onClick={() => {
          void handleCopy();
        }}
        aria-label={label}
        title={copyState === 'error' ? 'Clipboard unavailable' : 'Copy CIN'}
        className="inline-flex h-7 items-center gap-1 rounded-md border border-transparent px-1.5 text-[0.6875rem] font-medium text-ink-muted transition-colors hover:border-border-default hover:bg-surface-muted hover:text-navy-900 focus-visible:outline-emerald-600"
      >
        {copyState === 'copied' ? (
          <>
            <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            <span className="text-emerald-700">Copied</span>
          </>
        ) : copyState === 'error' ? (
          <>
            <AlertCircle className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
            <span className="text-red-700">Failed</span>
          </>
        ) : (
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
        )}
      </button>
      <span className="sr-only" aria-live="polite">
        {copyState === 'copied'
          ? `CIN ${cin} copied to clipboard`
          : copyState === 'error'
            ? `Failed to copy CIN ${cin}`
            : ''}
      </span>
    </span>
  );
}
