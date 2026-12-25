import { useEffect, useMemo, useState } from 'react';
import type { Company } from '../types/company';
import { createCompanySearchIndex, searchCompaniesWithIndex } from '../lib/search/searchEngine';
import { normalizeSearchText } from '../lib/search/searchNormalizer';
import type { CompanySearchResult } from '../lib/search/searchTypes';

export interface UseCompanySearchOptions {
  /** Debounce delay in milliseconds for interactive typing (default: 220ms). */
  readonly debounceMs?: number;
  /** Maximum number of results to return (default: 50). */
  readonly limit?: number;
}

export interface UseCompanySearchResult {
  readonly results: readonly CompanySearchResult[];
  readonly normalizedQuery: string;
  readonly hasQuery: boolean;
  readonly isSearching: boolean;
}

/**
 * Reusable React hook wrapping the hybrid company search engine.
 * Memoizes the Fuse.js + normalized index once per dataset change and
 * debounces query execution for smooth typing on desktop and mobile.
 */
export function useCompanySearch(
  companies: readonly Company[],
  query: string,
  options: UseCompanySearchOptions = {},
): UseCompanySearchResult {
  const { debounceMs = 220, limit = 50 } = options;
  const [debouncedQuery, setDebouncedQuery] = useState<string>(query);

  useEffect(() => {
    const timer = window.setTimeout(
      () => {
        setDebouncedQuery(query);
      },
      query.trim().length === 0 ? 0 : debounceMs,
    );

    return () => {
      window.clearTimeout(timer);
    };
  }, [query, debounceMs]);

  const effectiveQuery = query.trim().length === 0 ? '' : debouncedQuery;
  const searchIndex = useMemo(() => createCompanySearchIndex(companies), [companies]);

  const results = useMemo(() => {
    if (effectiveQuery.trim().length === 0) {
      return [];
    }
    return searchCompaniesWithIndex(searchIndex, effectiveQuery, { limit });
  }, [searchIndex, effectiveQuery, limit]);

  const hasQuery = query.trim().length > 0;
  const isSearching = hasQuery && query !== effectiveQuery;

  return {
    results,
    normalizedQuery: normalizeSearchText(effectiveQuery),
    hasQuery,
    isSearching,
  };
}
