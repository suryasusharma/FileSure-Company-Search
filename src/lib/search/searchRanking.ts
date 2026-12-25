import type { CompanySearchMatchType, CompanySearchResult } from './searchTypes';

/**
 * Deterministic ranking hierarchy. Lower number = higher priority.
 *
 * Priority order:
 * 1. Exact CIN
 * 2. Exact current company name
 * 3. Exact former company name
 * 4. Current company-name prefix
 * 5. Former company-name prefix
 * 6. Strong current-name partial match (or partial CIN)
 * 7. Strong former-name partial match
 * 8. Current-name fuzzy match
 * 9. Former-name fuzzy match
 */
export const MATCH_TYPE_PRIORITY: Readonly<Record<CompanySearchMatchType, number>> = {
  'exact-cin': 1,
  'exact-current-name': 2,
  'exact-former-name': 3,
  'current-name-prefix': 4,
  'former-name-prefix': 5,
  'current-name-partial': 6,
  'former-name-partial': 7,
  'current-name-fuzzy': 8,
  'former-name-fuzzy': 9,
};

/**
 * Compares two search results deterministically:
 * 1. Match-type tier priority
 * 2. Internal relevance score (higher first)
 * 3. Exactness of matched field (`company_number` > `name` > `old_name`)
 * 4. Company number ascending as the final stable tie-breaker
 */
export function compareSearchResults(a: CompanySearchResult, b: CompanySearchResult): number {
  const priorityDiff = MATCH_TYPE_PRIORITY[a.matchType] - MATCH_TYPE_PRIORITY[b.matchType];
  if (priorityDiff !== 0) {
    return priorityDiff;
  }

  const scoreDiff = b.relevanceScore - a.relevanceScore;
  if (scoreDiff !== 0) {
    return scoreDiff;
  }

  return a.company.company_number.localeCompare(b.company.company_number);
}

/**
 * Deduplicates results by `company_number` (keeping the highest-ranked match
 * explanation per distinct company). Never collapses distinct companies that
 * share the same current or former name.
 */
export function deduplicateAndRankResults(
  candidates: readonly CompanySearchResult[],
): CompanySearchResult[] {
  const bestByCin = new Map<string, CompanySearchResult>();

  for (const candidate of candidates) {
    const key = candidate.company.company_number;
    const existing = bestByCin.get(key);
    if (!existing || compareSearchResults(candidate, existing) < 0) {
      bestByCin.set(key, candidate);
    }
  }

  return [...bestByCin.values()].sort(compareSearchResults);
}
