import type { Company } from '../../types/company';
import { normalizeOptionalString } from '../../data/companyNormalizer';
import type { CompanyFilterOptions } from './filterTypes';

function extractUniqueSortedValues(values: readonly string[]): string[] {
  const seen = new Map<string, string>();

  for (const rawValue of values) {
    const cleaned = normalizeOptionalString(rawValue);
    if (cleaned === null) {
      continue;
    }
    const comparisonKey = cleaned.toLowerCase();
    if (!seen.has(comparisonKey)) {
      seen.set(comparisonKey, cleaned);
    }
  }

  return [...seen.values()].sort((a, b) => a.localeCompare(b));
}

/**
 * Dynamically derives unique, sorted, non-empty state and status filter options
 * from the actual loaded company dataset.
 */
export function buildCompanyFilterOptions(companies: readonly Company[]): CompanyFilterOptions {
  const states = extractUniqueSortedValues(companies.map((c) => c.state));
  const statuses = extractUniqueSortedValues(companies.map((c) => c.status));
  return { states, statuses };
}
