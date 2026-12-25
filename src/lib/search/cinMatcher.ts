import type { CompanySearchResult, IndexedCompany } from './searchTypes';
import { isLikelyCinQuery, normalizeCin } from './searchNormalizer';

/**
 * Dedicated CIN matcher supporting exact and partial CIN queries.
 * Case-insensitive and whitespace-tolerant without stripping meaningful characters.
 */
export function matchByCin(
  indexed: readonly IndexedCompany[],
  rawQuery: string,
): CompanySearchResult[] {
  const normalizedQuery = normalizeCin(rawQuery);
  if (normalizedQuery.length === 0 || !isLikelyCinQuery(rawQuery)) {
    return [];
  }

  const results: CompanySearchResult[] = [];

  for (const entry of indexed) {
    if (entry.normalizedCin === normalizedQuery) {
      results.push({
        company: entry.company,
        matchType: 'exact-cin',
        matchedField: 'company_number',
        matchedValue: entry.company.company_number,
        relevanceScore: 1000,
        explanation: 'Matched exact company identification number (CIN).',
      });
    } else if (entry.normalizedCin.includes(normalizedQuery)) {
      const startsWith = entry.normalizedCin.startsWith(normalizedQuery);
      results.push({
        company: entry.company,
        matchType: 'current-name-partial',
        matchedField: 'company_number',
        matchedValue: entry.company.company_number,
        relevanceScore: startsWith ? 620 : 540,
        explanation: startsWith
          ? 'CIN starts with your search query.'
          : 'Matched partial company identification number (CIN).',
      });
    }
  }

  return results;
}
