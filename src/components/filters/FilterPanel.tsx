import { useState } from 'react';
import { ChevronDown, ChevronUp, SlidersHorizontal } from 'lucide-react';
import type { CompanyFilterOptions, CompanyFilterState } from '../../lib/filters/filterTypes';
import { ClearFiltersButton } from './ClearFiltersButton';
import { StateFilter } from './StateFilter';
import { StatusFilter } from './StatusFilter';

interface FilterPanelProps {
  readonly options: CompanyFilterOptions;
  readonly filters: CompanyFilterState;
  readonly activeFilterCount: number;
  readonly disabled?: boolean;
  readonly onStateChange: (state: string | null) => void;
  readonly onStatusChange: (status: string | null) => void;
  readonly onClearAll: () => void;
}

export function FilterPanel({
  options,
  filters,
  activeFilterCount,
  disabled = false,
  onStateChange,
  onStatusChange,
  onClearAll,
}: FilterPanelProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <aside
      aria-label="Company filters"
      className="rounded-xl border border-border-default bg-surface shadow-surface"
    >
      {/* Mobile collapsible header */}
      <button
        type="button"
        onClick={() => {
          setMobileOpen((prev) => !prev);
        }}
        aria-expanded={mobileOpen}
        aria-controls="company-filter-controls"
        className="flex w-full items-center justify-between gap-2 px-5 py-3.5 text-left text-sm font-semibold text-navy-900 lg:hidden"
      >
        <span className="inline-flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-ink-muted" aria-hidden="true" />
          Filters
          {activeFilterCount > 0 && (
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-600 px-1.5 text-[0.6875rem] font-semibold text-white">
              {activeFilterCount}
            </span>
          )}
        </span>
        {mobileOpen ? (
          <ChevronUp className="h-4 w-4 text-ink-muted" aria-hidden="true" />
        ) : (
          <ChevronDown className="h-4 w-4 text-ink-muted" aria-hidden="true" />
        )}
      </button>

      {/* Desktop static header */}
      <div className="hidden items-center justify-between border-b border-border-subtle px-5 py-3.5 lg:flex">
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-navy-900">
          <SlidersHorizontal className="h-4 w-4 text-ink-muted" aria-hidden="true" />
          Filters
          {activeFilterCount > 0 && (
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-600 px-1.5 text-[0.6875rem] font-semibold text-white">
              {activeFilterCount}
            </span>
          )}
        </span>
        <ClearFiltersButton onClick={onClearAll} disabled={activeFilterCount === 0} />
      </div>

      {/* Controls body */}
      <div
        id="company-filter-controls"
        className={`space-y-4 border-t border-border-subtle px-5 py-4 lg:block lg:border-t-0 ${
          mobileOpen ? 'block' : 'hidden'
        }`}
      >
        <StateFilter
          states={options.states}
          selectedState={filters.state}
          onChange={onStateChange}
          disabled={disabled}
        />

        <StatusFilter
          statuses={options.statuses}
          selectedStatus={filters.status}
          onChange={onStatusChange}
          disabled={disabled}
        />

        {activeFilterCount > 0 && (
          <div className="pt-1 lg:hidden">
            <ClearFiltersButton onClick={onClearAll} />
          </div>
        )}
      </div>
    </aside>
  );
}
