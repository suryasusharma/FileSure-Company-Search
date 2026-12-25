import { useMemo, useState } from 'react';
import { AlertCircle, AlertTriangle, Building2, CheckCircle2, RefreshCw } from 'lucide-react';
import { ExportMenu } from './components/export/ExportMenu';
import { ActiveFilterChips } from './components/filters/ActiveFilterChips';
import { FilterPanel } from './components/filters/FilterPanel';
import { AppLayout } from './components/layout/AppLayout';
import { SearchBar } from './components/search/SearchBar';
import { SearchResults } from './components/search/SearchResults';
import { useCompanies } from './hooks/useCompanies';
import { useCompanyFilters } from './hooks/useCompanyFilters';
import { useCompanySearch } from './hooks/useCompanySearch';
import { filterSearchResults, matchesCompanyFilters } from './lib/filters/companyFilters';

export function App() {
  const { companies, metadata, isLoading, error, reload } = useCompanies();
  const [query, setQuery] = useState('');

  const { results: searchResults, hasQuery, isSearching } = useCompanySearch(companies, query);
  const {
    filters,
    options,
    activeFilterCount,
    hasActiveFilters,
    setStateFilter,
    setStatusFilter,
    clearStateFilter,
    clearStatusFilter,
    clearAllFilters,
  } = useCompanyFilters(companies);

  const filteredResults = useMemo(
    () => filterSearchResults(searchResults, filters),
    [searchResults, filters],
  );

  const filteredAllCompanies = useMemo(
    () => companies.filter((company) => matchesCompanyFilters(company, filters)),
    [companies, filters],
  );

  const searchResultCompanies = useMemo(
    () => filteredResults.map((result) => result.company),
    [filteredResults],
  );

  const hasWarnings = (metadata?.warningCount ?? 0) > 0;

  return (
    <AppLayout>
      <div className="space-y-6 sm:space-y-8">
        {/* Product Introduction & Live Search */}
        <section className="rounded-xl border border-border-default bg-surface p-6 shadow-surface sm:p-8 lg:p-10">
          <div className="max-w-3xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-600/20 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
              <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
              Indian Corporate Registry Lookup
            </div>

            <h1 className="text-2xl font-semibold tracking-tight text-navy-900 sm:text-4xl">
              FileSure Company Search
            </h1>

            <p className="mt-2.5 text-base leading-relaxed text-ink-secondary sm:text-lg">
              Find the right company. Even when you don&apos;t know its exact name.
            </p>
          </div>

          <div className="mt-6">
            <SearchBar
              value={query}
              onChange={setQuery}
              disabled={isLoading || error !== null}
              isSearching={isSearching}
            />
          </div>

          {/* Dataset Status Bar */}
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border-subtle pt-4 text-xs text-ink-muted">
            {isLoading && (
              <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                <RefreshCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                Loading company dataset…
              </span>
            )}

            {!isLoading && error !== null && (
              <div className="flex flex-wrap items-center gap-3 text-red-700" role="alert">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  {error}
                </span>
                <button
                  type="button"
                  onClick={reload}
                  className="inline-flex items-center gap-1 rounded-md border border-red-300 bg-red-50 px-2.5 py-1 text-[0.6875rem] font-medium text-red-800 hover:bg-red-100"
                >
                  <RefreshCw className="h-3 w-3" aria-hidden="true" />
                  Retry
                </button>
              </div>
            )}

            {!isLoading && error === null && metadata !== null && (
              <>
                <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {metadata.totalRecords.toLocaleString('en-IN')} companies indexed
                </span>
                <span>{metadata.distinctStates} states</span>
                <span>{metadata.distinctStatuses} statuses</span>
                <span>{metadata.recordsWithOldName} with former names</span>
                {hasWarnings && (
                  <span className="inline-flex items-center gap-1 text-amber-800">
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    {metadata.warningCount} duplicate-name warnings retained
                  </span>
                )}
              </>
            )}
          </div>
        </section>

        {/* Search & Filter Workspace */}
        {!isLoading && error === null && (
          <section
            aria-label="Search results and filters workspace"
            className="grid grid-cols-1 gap-6 lg:grid-cols-12"
          >
            <div className="lg:col-span-3">
              <FilterPanel
                options={options}
                filters={filters}
                activeFilterCount={activeFilterCount}
                onStateChange={setStateFilter}
                onStatusChange={setStatusFilter}
                onClearAll={clearAllFilters}
              />
            </div>

            <div className="space-y-4 lg:col-span-9">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <ActiveFilterChips
                    filters={filters}
                    onRemoveState={clearStateFilter}
                    onRemoveStatus={clearStatusFilter}
                    onClearAll={clearAllFilters}
                  />
                </div>

                <ExportMenu
                  allCompanies={companies}
                  filteredCompanies={filteredAllCompanies}
                  searchResultCompanies={searchResultCompanies}
                  columns={metadata?.headers}
                  hasActiveFilters={hasActiveFilters}
                  hasQuery={hasQuery}
                />
              </div>

              <SearchResults
                results={filteredResults}
                totalUnfilteredCount={searchResults.length}
                hasActiveFilters={hasActiveFilters}
                hasQuery={hasQuery}
                isSearching={isSearching}
                query={query}
                onClearFilters={clearAllFilters}
                onClearSearch={() => {
                  setQuery('');
                }}
              />
            </div>
          </section>
        )}
      </div>
    </AppLayout>
  );
}

export default App;
