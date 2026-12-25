/**
 * State model for company attribute filters.
 * Kept strictly separate from search query state.
 */
export interface CompanyFilterState {
  readonly state: string | null;
  readonly status: string | null;
}

/**
 * Dynamic filter option lists derived directly from the loaded dataset.
 */
export interface CompanyFilterOptions {
  readonly states: readonly string[];
  readonly statuses: readonly string[];
}
