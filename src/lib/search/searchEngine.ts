import type { Company } from '../../types/company';
import { matchByCin } from './cinMatcher';
import { createCompanySearchIndex, matchByFuzzy, matchByNameDeterministic } from './searchMatcher';
import type { CompanySearchIndex } from './searchMatcher';
import { deduplicateAndRankResults } from './searchRanking';
import type { CompanySearchResult, SearchOptions } from './searchTypes';

export { createCompanySearchIndex };
export type { CompanySearchIndex };

const DEFAULT_RESULT_LIMIT = 50;

/**
 * Searches a pre-built `CompanySearchIndex` using the hybrid pipeline:
 * 1. Exact & partial CIN matching
 * 2. Deterministic current & former name matching (exact, prefix, partial/token)
 * 3. Fuse.js typo-tolerant fuzzy matching (for queries >= 3 chars)
 * 4. Deterministic ranking & deduplication by CIN (never collapsing shared names)
 */
export function searchCompaniesWithIndex(
  index: CompanySearchIndex,
  rawQuery: string,
  options: SearchOptions = {},
): CompanySearchResult[] {
  const trimmed = rawQuery.trim();
  if (trimmed.length === 0) {
    return [];
  }

  const limit = options.limit ?? DEFAULT_RESULT_LIMIT;
  const cinMatches = matchByCin(index.entries, trimmed);
  const nameMatches = matchByNameDeterministic(index.entries, trimmed);
  const fuzzyMatches = matchByFuzzy(index, trimmed);

  const ranked = deduplicateAndRankResults([...cinMatches, ...nameMatches, ...fuzzyMatches]);
  return ranked.slice(0, limit);
}

/**
 * Convenience helper for one-off searches and tests.
 * For interactive React UIs, prefer `createCompanySearchIndex` + `searchCompaniesWithIndex`
 * (or the `useCompanySearch` hook) so the index is built only once.
 */
export function searchCompanies(
  companies: readonly Company[],
  rawQuery: string,
  options: SearchOptions = {},
): CompanySearchResult[] {
  const index = createCompanySearchIndex(companies);
  return searchCompaniesWithIndex(index, rawQuery, options);
}
