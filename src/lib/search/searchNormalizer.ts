import { normalizeWhitespace } from '../../data/companyNormalizer';

/**
 * Legal suffix patterns normalized ONLY in derived comparison keys.
 * Original displayed company names are never modified.
 */
const LEGAL_SUFFIX_REPLACEMENTS: readonly (readonly [RegExp, string])[] = [
  [/\bprivate\s+limited\b/g, 'pvt ltd'],
  [/\bprivate\s+ltd\b/g, 'pvt ltd'],
  [/\bpvt\s+limited\b/g, 'pvt ltd'],
  [/\blimited\b/g, 'ltd'],
];

/**
 * Normalizes a Corporate Identification Number (CIN) for matching.
 * Preserves all alphanumeric characters while ignoring surrounding whitespace
 * and normalizing case to uppercase.
 */
export function normalizeCin(value: string): string {
  return value.trim().toUpperCase();
}

/**
 * Detects whether a query looks like a full or partial Indian CIN
 * (e.g. `U63241UP2023PTC100000`, `100000`, `UP2023PTC`, `U63241`).
 * Never mistakes ordinary company-name words for a CIN.
 */
export function isLikelyCinQuery(rawQuery: string): boolean {
  const cleaned = normalizeCin(rawQuery);
  if (cleaned.length < 3 || /\s/.test(cleaned)) {
    return false;
  }
  // Must contain only alphanumeric characters and include at least one digit
  return /^[A-Z0-9]+$/.test(cleaned) && /\d/.test(cleaned);
}

/**
 * Normalizes a company name or query for matching:
 * - Lowercase
 * - Strips punctuation (periods, commas, hyphens, quotes, etc.) to spaces
 * - Collapses repeated whitespace
 */
export function normalizeSearchText(value: string): string {
  const withoutPunctuation = value.toLowerCase().replace(/[^a-z0-9\s]/g, ' ');
  return normalizeWhitespace(withoutPunctuation);
}

/**
 * Produces a canonical comparison string with common legal suffix variations
 * standardized (e.g., `PRIVATE LIMITED` -> `pvt ltd`, `LIMITED` -> `ltd`).
 */
export function normalizeCanonicalName(value: string): string {
  let result = normalizeSearchText(value);
  for (const [pattern, replacement] of LEGAL_SUFFIX_REPLACEMENTS) {
    result = result.replace(pattern, replacement);
  }
  return normalizeWhitespace(result);
}

/**
 * Splits normalized text into non-empty search tokens.
 */
export function tokenizeSearchText(normalizedValue: string): string[] {
  if (normalizedValue.length === 0) {
    return [];
  }
  return normalizedValue.split(' ').filter((token) => token.length > 0);
}
