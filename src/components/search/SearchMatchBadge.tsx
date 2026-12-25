import type { CompanySearchMatchType } from '../../lib/search/searchTypes';

interface SearchMatchBadgeProps {
  readonly matchType: CompanySearchMatchType;
}

const BADGE_CONFIG: Readonly<
  Record<CompanySearchMatchType, { readonly label: string; readonly className: string }>
> = {
  'exact-cin': {
    label: 'Exact CIN match',
    className: 'border-emerald-600/25 bg-emerald-50 text-emerald-700',
  },
  'exact-current-name': {
    label: 'Exact name match',
    className: 'border-emerald-600/25 bg-emerald-50 text-emerald-700',
  },
  'exact-former-name': {
    label: 'Exact former-name match',
    className: 'border-amber-300/80 bg-amber-50 text-amber-800',
  },
  'current-name-prefix': {
    label: 'Prefix match',
    className: 'border-navy-900/15 bg-navy-900/5 text-navy-900',
  },
  'former-name-prefix': {
    label: 'Former-name match',
    className: 'border-amber-200 bg-amber-50/70 text-amber-800',
  },
  'current-name-partial': {
    label: 'Partial match',
    className: 'border-border-default bg-surface-muted text-ink-secondary',
  },
  'former-name-partial': {
    label: 'Former-name match',
    className: 'border-amber-200 bg-amber-50/70 text-amber-800',
  },
  'current-name-fuzzy': {
    label: 'Fuzzy match',
    className: 'border-border-default bg-surface-muted text-ink-muted',
  },
  'former-name-fuzzy': {
    label: 'Former-name fuzzy match',
    className: 'border-amber-200/80 bg-amber-50/50 text-amber-800',
  },
};

export function SearchMatchBadge({ matchType }: SearchMatchBadgeProps) {
  const { label, className } = BADGE_CONFIG[matchType];

  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[0.6875rem] font-medium ${className}`}
    >
      {label}
    </span>
  );
}
