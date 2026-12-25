import type { Company } from '../../types/company';
import { normalizeComparisonText } from '../../data/companyNormalizer';
import type { CompanySearchResult } from '../search/searchTypes';
import type { CompanyFilterState } from './filterTypes';

/**
 * Returns the number of currently active filters.
 */
export function getActiveFilterCount(filters: CompanyFilterState): number {
  let count = 0;
  if (filters.state !== null) count += 1;
  if (filters.status !== null) count += 1;
  return count;
}

/**
 * Evaluates whether a single company satisfies all active filters using AND logic.
 * Comparison trims harmless surrounding whitespace and preserves original values.
 */
export function matchesCompanyFilters(company: Company, filters: CompanyFilterState): boolean {
  if (filters.state !== null) {
    if (normalizeComparisonText(company.state) !== normalizeComparisonText(filters.state)) {
      return false;
    }
  }

  if (filters.status !== null) {
    if (normalizeComparisonText(company.status) !== normalizeComparisonText(filters.status)) {
      return false;
    }
  }

  return true;
}

/**
 * Filters Stage 3 search results without mutating records or altering
 * ranking order, matchType, matchedField, matchedValue, relevanceScore, or explanations.
 */
export function filterSearchResults(
  results: readonly CompanySearchResult[],
  filters: CompanyFilterState,
): CompanySearchResult[] {
  if (filters.state === null && filters.status === null) {
    return [...results];
  }

  return results.filter((result) => matchesCompanyFilters(result.company, filters));
}
