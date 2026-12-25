import { useCallback, useMemo, useState } from 'react';
import type { Company } from '../types/company';
import { getActiveFilterCount } from '../lib/filters/companyFilters';
import { buildCompanyFilterOptions } from '../lib/filters/filterOptions';
import type { CompanyFilterOptions, CompanyFilterState } from '../lib/filters/filterTypes';

export interface UseCompanyFiltersResult {
  readonly filters: CompanyFilterState;
  readonly options: CompanyFilterOptions;
  readonly activeFilterCount: number;
  readonly hasActiveFilters: boolean;
  readonly setStateFilter: (state: string | null) => void;
  readonly setStatusFilter: (status: string | null) => void;
  readonly clearStateFilter: () => void;
  readonly clearStatusFilter: () => void;
  readonly clearAllFilters: () => void;
}

const INITIAL_FILTER_STATE: CompanyFilterState = {
  state: null,
  status: null,
};

/**
 * Manages independent state and status filters alongside dynamic options
 * derived from the actual company dataset.
 */
export function useCompanyFilters(companies: readonly Company[]): UseCompanyFiltersResult {
  const [filters, setFilters] = useState<CompanyFilterState>(INITIAL_FILTER_STATE);

  const options = useMemo(() => buildCompanyFilterOptions(companies), [companies]);

  const setStateFilter = useCallback((state: string | null) => {
    const normalized = state !== null && state.trim().length > 0 ? state.trim() : null;
    setFilters((prev) => ({ ...prev, state: normalized }));
  }, []);

  const setStatusFilter = useCallback((status: string | null) => {
    const normalized = status !== null && status.trim().length > 0 ? status.trim() : null;
    setFilters((prev) => ({ ...prev, status: normalized }));
  }, []);

  const clearStateFilter = useCallback(() => {
    setFilters((prev) => ({ ...prev, state: null }));
  }, []);

  const clearStatusFilter = useCallback(() => {
    setFilters((prev) => ({ ...prev, status: null }));
  }, []);

  const clearAllFilters = useCallback(() => {
    setFilters(INITIAL_FILTER_STATE);
  }, []);

  const activeFilterCount = getActiveFilterCount(filters);

  return {
    filters,
    options,
    activeFilterCount,
    hasActiveFilters: activeFilterCount > 0,
    setStateFilter,
    setStatusFilter,
    clearStateFilter,
    clearStatusFilter,
    clearAllFilters,
  };
}
