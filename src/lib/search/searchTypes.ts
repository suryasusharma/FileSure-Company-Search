import type { Company } from '../../types/company';

/**
 * Match classifications ordered from highest to lowest ranking priority.
 */
export type CompanySearchMatchType =
  | 'exact-cin'
  | 'exact-current-name'
  | 'exact-former-name'
  | 'current-name-prefix'
  | 'former-name-prefix'
  | 'current-name-partial'
  | 'former-name-partial'
  | 'current-name-fuzzy'
  | 'former-name-fuzzy';

export type MatchedField = 'company_number' | 'name' | 'old_name';

/**
 * Structured search result explaining why a company matched a query.
 */
export interface CompanySearchResult {
  readonly company: Company;
  readonly matchType: CompanySearchMatchType;
  readonly matchedField: MatchedField;
  readonly matchedValue: string;
  /** Internal deterministic score (higher is better within its match tier). */
  readonly relevanceScore: number;
  readonly explanation: string;
}

/**
 * Pre-normalized company representation cached once inside the search index.
 */
export interface IndexedCompany {
  readonly company: Company;
  readonly normalizedCin: string;
  readonly normalizedName: string;
  readonly normalizedNameCanonical: string;
  readonly nameTokens: readonly string[];
  readonly normalizedOldName: string;
  readonly normalizedOldNameCanonical: string;
  readonly oldNameTokens: readonly string[];
}

export interface SearchOptions {
  /** Maximum number of results to return (default: 50). */
  readonly limit?: number;
}
