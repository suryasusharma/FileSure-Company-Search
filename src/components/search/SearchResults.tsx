import { Building2, SearchX } from 'lucide-react';
import type { CompanySearchResult } from '../../lib/search/searchTypes';
import { CompanyResultCard } from '../company/CompanyResultCard';

interface SearchResultsProps {
  readonly results: readonly CompanySearchResult[];
  readonly totalUnfilteredCount: number;
  readonly hasActiveFilters: boolean;
  readonly hasQuery: boolean;
  readonly isSearching: boolean;
  readonly query: string;
  readonly onClearFilters: () => void;
  readonly onClearSearch: () => void;
}

export function SearchResults({
  results,
  totalUnfilteredCount,
  hasActiveFilters,
  hasQuery,
  isSearching,
  query,
  onClearFilters,
  onClearSearch,
}: SearchResultsProps) {
  if (!hasQuery) {
    return (
      <div className="rounded-xl border border-dashed border-border-strong bg-surface p-8 text-center sm:p-10">
        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-border-default bg-surface-muted text-navy-900">
          <Building2 className="h-5 w-5" aria-hidden="true" />
        </div>
        <h3 className="text-sm font-semibold text-navy-900">Ready to search</h3>
        <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-ink-secondary">
          Enter a current name, former name, partial keyword, misspelled name, or Corporate
          Identification Number (CIN) above.
        </p>
      </div>
    );
  }

  if (!isSearching && results.length === 0) {
    const eliminatedByFilters = hasActiveFilters && totalUnfilteredCount > 0;

    return (
      <div
        role="status"
        className="rounded-xl border border-border-default bg-surface p-8 text-center sm:p-10"
      >
        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-border-default bg-surface-muted text-ink-muted">
          <SearchX className="h-5 w-5" aria-hidden="true" />
        </div>
        <h3 className="text-sm font-semibold text-navy-900">
          {eliminatedByFilters
            ? 'No companies match the selected filters.'
            : 'No companies match your search.'}
        </h3>
        <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-ink-secondary">
          {eliminatedByFilters
            ? `${String(totalUnfilteredCount)} ${
                totalUnfilteredCount === 1 ? 'company matched' : 'companies matched'
              } "${query.trim()}", but none match your active filters.`
            : `No records matched "${query.trim()}". Check spelling, try a shorter query, or search by a CIN or former name.`}
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          {eliminatedByFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex items-center rounded-lg border border-emerald-600/30 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-700 transition-colors hover:bg-emerald-100 focus-visible:outline-emerald-600"
            >
              Clear filters
            </button>
          )}
          <button
            type="button"
            onClick={onClearSearch}
            className="inline-flex items-center rounded-lg border border-border-default bg-surface px-3.5 py-2 text-xs font-medium text-ink-secondary transition-colors hover:bg-surface-muted hover:text-navy-900 focus-visible:outline-emerald-600"
          >
            Clear search
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-medium text-ink-secondary" aria-live="polite">
          Showing <span className="font-semibold text-navy-900">{results.length}</span>
          {hasActiveFilters && totalUnfilteredCount !== results.length && (
            <>
              {' '}
              of <span className="font-semibold text-navy-900">{totalUnfilteredCount}</span>
            </>
          )}{' '}
          matching {results.length === 1 ? 'company' : 'companies'}
        </p>
      </div>

      <ul className="space-y-3" aria-label="Company search results">
        {results.map((result) => (
          <li key={result.company.company_number}>
            <CompanyResultCard result={result} />
          </li>
        ))}
      </ul>
    </div>
  );
}
