import { X } from 'lucide-react';
import type { CompanyFilterState } from '../../lib/filters/filterTypes';
import { ClearFiltersButton } from './ClearFiltersButton';

interface ActiveFilterChipsProps {
  readonly filters: CompanyFilterState;
  readonly onRemoveState: () => void;
  readonly onRemoveStatus: () => void;
  readonly onClearAll: () => void;
}

export function ActiveFilterChips({
  filters,
  onRemoveState,
  onRemoveStatus,
  onClearAll,
}: ActiveFilterChipsProps) {
  const hasState = filters.state !== null;
  const hasStatus = filters.status !== null;

  if (!hasState && !hasStatus) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2" role="region" aria-label="Active filters">
      {hasState && (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-navy-900/15 bg-navy-900/5 py-1 pr-1.5 pl-3 text-xs font-medium text-navy-900">
          <span>State: {filters.state}</span>
          <button
            type="button"
            onClick={onRemoveState}
            aria-label={`Remove state filter ${filters.state}`}
            className="inline-flex h-5 w-5 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-navy-900/10 hover:text-navy-900"
          >
            <X className="h-3 w-3" aria-hidden="true" />
          </button>
        </span>
      )}

      {hasStatus && (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/25 bg-emerald-50 py-1 pr-1.5 pl-3 text-xs font-medium text-emerald-700">
          <span>Status: {filters.status}</span>
          <button
            type="button"
            onClick={onRemoveStatus}
            aria-label={`Remove status filter ${filters.status}`}
            className="inline-flex h-5 w-5 items-center justify-center rounded-full text-emerald-700/80 transition-colors hover:bg-emerald-600/15 hover:text-emerald-700"
          >
            <X className="h-3 w-3" aria-hidden="true" />
          </button>
        </span>
      )}

      <ClearFiltersButton onClick={onClearAll} className="ml-1" />
    </div>
  );
}
