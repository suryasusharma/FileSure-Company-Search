import { Building2, History, SearchX } from 'lucide-react';
import type { CompanySearchResult } from '../../lib/search/searchTypes';
import { SearchMatchBadge } from './SearchMatchBadge';

interface SearchResultsProps {
  readonly results: readonly CompanySearchResult[];
  readonly totalUnfilteredCount: number;
  readonly hasActiveFilters: boolean;
  readonly hasQuery: boolean;
  readonly isSearching: boolean;
  readonly query: string;
  readonly onClearFilters: () => void;
}

export function SearchResults({
  results,
  totalUnfilteredCount,
  hasActiveFilters,
  hasQuery,
  isSearching,
  query,
  onClearFilters,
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
            : `No records matched "${query.trim()}". Check spelling or try searching by a partial company name or CIN.`}
        </p>
        {eliminatedByFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="mt-4 inline-flex items-center rounded-lg border border-emerald-600/30 bg-emerald-50 px-3.5 py-1.5 text-xs font-medium text-emerald-700 transition-colors hover:bg-emerald-100"
          >
            Clear filters
          </button>
        )}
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
        {results.map((result) => {
          const { company, matchType, explanation } = result;
          const isFormerMatch =
            matchType === 'exact-former-name' ||
            matchType === 'former-name-prefix' ||
            matchType === 'former-name-partial' ||
            matchType === 'former-name-fuzzy';

          return (
            <li
              key={company.company_number}
              className="rounded-xl border border-border-default bg-surface p-5 shadow-surface transition-colors hover:border-border-strong"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 space-y-1.5">
                  <h3 className="text-base font-semibold tracking-tight text-navy-900">
                    {company.name}
                  </h3>

                  {company.old_name && (
                    <p
                      className={
                        isFormerMatch
                          ? 'inline-flex flex-wrap items-center gap-1.5 rounded-md bg-amber-50 px-2 py-0.5 text-xs text-amber-900'
                          : 'inline-flex flex-wrap items-center gap-1.5 text-xs text-ink-muted'
                      }
                    >
                      <History className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Formerly: {company.old_name}</span>
                    </p>
                  )}
                </div>

                <SearchMatchBadge matchType={matchType} />
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-border-subtle pt-3 text-xs sm:grid-cols-4">
                <div>
                  <dt className="text-[0.6875rem] font-medium tracking-wide text-ink-muted uppercase">
                    CIN
                  </dt>
                  <dd className="font-cin mt-0.5 font-medium text-navy-900">
                    {company.company_number}
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.6875rem] font-medium tracking-wide text-ink-muted uppercase">
                    State
                  </dt>
                  <dd className="mt-0.5 text-ink-primary">{company.state}</dd>
                </div>
                <div>
                  <dt className="text-[0.6875rem] font-medium tracking-wide text-ink-muted uppercase">
                    Incorporated
                  </dt>
                  <dd className="font-cin mt-0.5 text-ink-primary">{company.incorporated}</dd>
                </div>
                <div>
                  <dt className="text-[0.6875rem] font-medium tracking-wide text-ink-muted uppercase">
                    Status
                  </dt>
                  <dd className="mt-0.5 text-ink-primary">{company.status}</dd>
                </div>
              </dl>

              <p className="mt-3 text-xs text-ink-muted">{explanation}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
