import type { CompanyStatus } from '../../types/company';

interface CompanyStatusBadgeProps {
  readonly status: CompanyStatus;
}

interface StatusStyle {
  readonly dotClassName: string;
  readonly badgeClassName: string;
}

const KNOWN_STATUS_STYLES: Readonly<Record<string, StatusStyle>> = {
  Active: {
    dotClassName: 'bg-emerald-600',
    badgeClassName: 'border-emerald-600/20 bg-emerald-50 text-emerald-700',
  },
  Amalgamated: {
    dotClassName: 'bg-sky-600',
    badgeClassName: 'border-sky-200 bg-sky-50 text-sky-800',
  },
  'Strike Off': {
    dotClassName: 'bg-slate-500',
    badgeClassName: 'border-border-default bg-surface-muted text-ink-secondary',
  },
  'Under Liquidation': {
    dotClassName: 'bg-amber-600',
    badgeClassName: 'border-amber-200 bg-amber-50 text-amber-800',
  },
};

const FALLBACK_STATUS_STYLE: StatusStyle = {
  dotClassName: 'bg-ink-muted',
  badgeClassName: 'border-border-default bg-surface-muted text-ink-secondary',
};

/**
 * Restrained, accessible status badge supporting any status value from the CSV.
 * Always pairs color with explicit text label so status is never conveyed by color alone.
 */
export function CompanyStatusBadge({ status }: CompanyStatusBadgeProps) {
  const style = KNOWN_STATUS_STYLES[status] ?? FALLBACK_STATUS_STYLE;

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[0.6875rem] font-medium ${style.badgeClassName}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dotClassName}`} aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}
