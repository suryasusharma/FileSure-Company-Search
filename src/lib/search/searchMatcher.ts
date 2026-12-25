import Fuse from 'fuse.js';
import type { Company } from '../../types/company';
import type { CompanySearchResult, IndexedCompany } from './searchTypes';
import {
  normalizeCanonicalName,
  normalizeCin,
  normalizeSearchText,
  tokenizeSearchText,
} from './searchNormalizer';

export interface CompanySearchIndex {
  readonly entries: readonly IndexedCompany[];
  readonly fuse: Fuse<IndexedCompany>;
}

/** Minimum query length before fuzzy matching is activated to avoid noisy results. */
export const MIN_FUZZY_QUERY_LENGTH = 3;

/**
 * Builds a pre-normalized search index and Fuse.js fuzzy instance once per dataset.
 * Tuned for Indian company names (moderate threshold, location-independent matching,
 * weighted toward current name over former name).
 */
export function createCompanySearchIndex(companies: readonly Company[]): CompanySearchIndex {
  const entries: IndexedCompany[] = companies.map((company) => {
    const normalizedName = normalizeSearchText(company.name);
    const normalizedNameCanonical = normalizeCanonicalName(company.name);
    const normalizedOldName = company.old_name ? normalizeSearchText(company.old_name) : '';
    const normalizedOldNameCanonical = company.old_name
      ? normalizeCanonicalName(company.old_name)
      : '';

    return {
      company,
      normalizedCin: normalizeCin(company.company_number),
      normalizedName,
      normalizedNameCanonical,
      nameTokens: tokenizeSearchText(normalizedName),
      normalizedOldName,
      normalizedOldNameCanonical,
      oldNameTokens: tokenizeSearchText(normalizedOldName),
    };
  });

  const fuse = new Fuse<IndexedCompany>(entries, {
    includeScore: true,
    includeMatches: true,
    threshold: 0.38,
    ignoreLocation: true,
    minMatchCharLength: 3,
    keys: [
      { name: 'normalizedName', weight: 0.65 },
      { name: 'normalizedOldName', weight: 0.35 },
    ],
  });

  return { entries, fuse };
}

/**
 * Runs deterministic exact, prefix, and partial/token matching against both
 * current and former company names.
 */
export function matchByNameDeterministic(
  entries: readonly IndexedCompany[],
  rawQuery: string,
): CompanySearchResult[] {
  const normalizedQuery = normalizeSearchText(rawQuery);
  const canonicalQuery = normalizeCanonicalName(rawQuery);
  const queryTokens = tokenizeSearchText(normalizedQuery);

  if (normalizedQuery.length < 2 || queryTokens.length === 0) {
    return [];
  }

  const results: CompanySearchResult[] = [];

  for (const entry of entries) {
    // 1. Exact current name match
    if (
      entry.normalizedName === normalizedQuery ||
      entry.normalizedNameCanonical === canonicalQuery
    ) {
      results.push({
        company: entry.company,
        matchType: 'exact-current-name',
        matchedField: 'name',
        matchedValue: entry.company.name,
        relevanceScore: 950,
        explanation: 'Matched exact current registered name.',
      });
      continue;
    }

    // 2. Exact former name match
    if (
      entry.normalizedOldName.length > 0 &&
      (entry.normalizedOldName === normalizedQuery ||
        entry.normalizedOldNameCanonical === canonicalQuery)
    ) {
      results.push({
        company: entry.company,
        matchType: 'exact-former-name',
        matchedField: 'old_name',
        matchedValue: entry.company.old_name ?? '',
        relevanceScore: 900,
        explanation: 'Matched exact former company name.',
      });
      continue;
    }

    // 3. Prefix matches
    if (
      entry.normalizedName.startsWith(normalizedQuery) ||
      entry.normalizedNameCanonical.startsWith(canonicalQuery)
    ) {
      const lengthRatio = Math.min(
        1,
        normalizedQuery.length / Math.max(1, entry.normalizedName.length),
      );
      results.push({
        company: entry.company,
        matchType: 'current-name-prefix',
        matchedField: 'name',
        matchedValue: entry.company.name,
        relevanceScore: 760 + Math.round(lengthRatio * 100),
        explanation: 'Current company name starts with your query.',
      });
      continue;
    }

    if (
      entry.normalizedOldName.length > 0 &&
      (entry.normalizedOldName.startsWith(normalizedQuery) ||
        entry.normalizedOldNameCanonical.startsWith(canonicalQuery))
    ) {
      const lengthRatio = Math.min(
        1,
        normalizedQuery.length / Math.max(1, entry.normalizedOldName.length),
      );
      results.push({
        company: entry.company,
        matchType: 'former-name-prefix',
        matchedField: 'old_name',
        matchedValue: entry.company.old_name ?? '',
        relevanceScore: 700 + Math.round(lengthRatio * 100),
        explanation: 'Former company name starts with your query.',
      });
      continue;
    }

    // 4. Partial / substring & multi-token word matching
    const nameContainsSubstring =
      entry.normalizedName.includes(normalizedQuery) ||
      entry.normalizedNameCanonical.includes(canonicalQuery);
    const nameAllTokensMatch =
      queryTokens.length > 1 &&
      queryTokens.every((qt) => entry.nameTokens.some((nt) => nt.includes(qt)));

    if (nameContainsSubstring || nameAllTokensMatch) {
      results.push({
        company: entry.company,
        matchType: 'current-name-partial',
        matchedField: 'name',
        matchedValue: entry.company.name,
        relevanceScore: nameContainsSubstring ? 580 : 520,
        explanation: nameContainsSubstring
          ? 'Matched part of the current company name.'
          : 'Matched all query words in the current company name.',
      });
      continue;
    }

    if (entry.normalizedOldName.length > 0) {
      const oldContainsSubstring =
        entry.normalizedOldName.includes(normalizedQuery) ||
        entry.normalizedOldNameCanonical.includes(canonicalQuery);
      const oldAllTokensMatch =
        queryTokens.length > 1 &&
        queryTokens.every((qt) => entry.oldNameTokens.some((ot) => ot.includes(qt)));

      if (oldContainsSubstring || oldAllTokensMatch) {
        results.push({
          company: entry.company,
          matchType: 'former-name-partial',
          matchedField: 'old_name',
          matchedValue: entry.company.old_name ?? '',
          relevanceScore: oldContainsSubstring ? 480 : 440,
          explanation: 'Found using a partial former company name match.',
        });
      }
    }
  }

  return results;
}

/**
 * Runs Fuse.js typo-tolerant fuzzy matching for queries at least
 * `MIN_FUZZY_QUERY_LENGTH` characters long.
 */
export function matchByFuzzy(index: CompanySearchIndex, rawQuery: string): CompanySearchResult[] {
  const normalizedQuery = normalizeSearchText(rawQuery);
  if (normalizedQuery.length < MIN_FUZZY_QUERY_LENGTH) {
    return [];
  }

  const fuseResults = index.fuse.search(normalizedQuery);
  const results: CompanySearchResult[] = [];

  for (const item of fuseResults) {
    const score = item.score ?? 1;

    const matchedOldName =
      Boolean(item.matches?.some((m) => m.key === 'normalizedOldName')) &&
      !item.matches?.some((m) => m.key === 'normalizedName');

    const internalScore = Math.round((1 - score) * 300);

    if (matchedOldName && item.item.company.old_name) {
      results.push({
        company: item.item.company,
        matchType: 'former-name-fuzzy',
        matchedField: 'old_name',
        matchedValue: item.item.company.old_name,
        relevanceScore: internalScore,
        explanation: 'Found via similar spelling in a former company name.',
      });
    } else {
      results.push({
        company: item.item.company,
        matchType: 'current-name-fuzzy',
        matchedField: 'name',
        matchedValue: item.item.company.name,
        relevanceScore: internalScore,
        explanation: 'Similar spelling detected in current company name.',
      });
    }
  }

  return results;
}
