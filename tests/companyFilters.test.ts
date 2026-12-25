import fs from 'node:fs';
import path from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { buildCompanyDatasetFromCsv } from '../src/data/companyDataService';
import type { Company } from '../src/types/company';
import {
  filterSearchResults,
  getActiveFilterCount,
  matchesCompanyFilters,
} from '../src/lib/filters/companyFilters';
import { buildCompanyFilterOptions } from '../src/lib/filters/filterOptions';
import { createCompanySearchIndex, searchCompaniesWithIndex } from '../src/lib/search/searchEngine';
import type { CompanySearchIndex } from '../src/lib/search/searchEngine';

describe('companyFilters (actual public/companies.csv dataset)', () => {
  let companies: readonly Company[];
  let index: CompanySearchIndex;

  beforeAll(() => {
    const csvPath = path.resolve(process.cwd(), 'public/companies.csv');
    const csvText = fs.readFileSync(csvPath, 'utf8');
    companies = buildCompanyDatasetFromCsv(csvText, '/companies.csv').companies;
    index = createCompanySearchIndex(companies);
  });

  it('derives dynamic sorted unique state and status options from the dataset', () => {
    const options = buildCompanyFilterOptions(companies);
    expect(options.states).toHaveLength(10);
    expect(options.statuses).toEqual(['Active', 'Amalgamated', 'Strike Off', 'Under Liquidation']);
    // Verify alphabetical sorting
    expect([...options.states].sort((a, b) => a.localeCompare(b))).toEqual(options.states);
  });

  it('filters by state and handles surrounding whitespace', () => {
    const searchResults = searchCompaniesWithIndex(index, 'Bluepeak');
    const filtered = filterSearchResults(searchResults, {
      state: '  Maharashtra  ',
      status: null,
    });

    expect(filtered.length).toBeGreaterThan(0);
    expect(filtered.every((r) => r.company.state === 'Maharashtra')).toBe(true);
  });

  it('filters by every status present in the dataset', () => {
    const { statuses } = buildCompanyFilterOptions(companies);
    const searchResults = searchCompaniesWithIndex(index, 'Private Limited', { limit: 600 });

    for (const status of statuses) {
      const filtered = filterSearchResults(searchResults, { state: null, status });
      expect(filtered.length).toBeGreaterThan(0);
      expect(filtered.every((r) => r.company.status === status)).toBe(true);
    }
  });

  it('applies AND logic for combined state and status filters', () => {
    const searchResults = searchCompaniesWithIndex(index, 'Private Limited', { limit: 600 });
    const filtered = filterSearchResults(searchResults, {
      state: 'Karnataka',
      status: 'Active',
    });

    expect(filtered.length).toBeGreaterThan(0);
    expect(
      filtered.every((r) => r.company.state === 'Karnataka' && r.company.status === 'Active'),
    ).toBe(true);
  });

  it('returns empty array for unknown state or status', () => {
    const searchResults = searchCompaniesWithIndex(index, 'Bluepeak');
    expect(filterSearchResults(searchResults, { state: 'Atlantis', status: null })).toEqual([]);
    expect(filterSearchResults(searchResults, { state: null, status: 'DissolvedX' })).toEqual([]);
  });

  it('preserves Stage 3 ranking order and match metadata after filtering', () => {
    const searchResults = searchCompaniesWithIndex(index, 'Bluepeak', { limit: 100 });
    const filtered = filterSearchResults(searchResults, { state: null, status: 'Active' });
    const expectedOrder = searchResults
      .filter((r) => r.company.status === 'Active')
      .map((r) => r.company.company_number);

    expect(filtered.map((r) => r.company.company_number)).toEqual(expectedOrder);
    for (const item of filtered) {
      const original = searchResults.find(
        (r) => r.company.company_number === item.company.company_number,
      );
      expect(item.matchType).toBe(original?.matchType);
      expect(item.explanation).toBe(original?.explanation);
    }
  });

  it('retains duplicate company names as separate records when both match filters', () => {
    const matches = companies.filter((c) =>
      matchesCompanyFilters(c, { state: 'Uttar Pradesh', status: null }),
    );
    expect(matches.length).toBe(70);
    expect(getActiveFilterCount({ state: 'Uttar Pradesh', status: null })).toBe(1);
    expect(getActiveFilterCount({ state: 'Uttar Pradesh', status: 'Active' })).toBe(2);
    expect(getActiveFilterCount({ state: null, status: null })).toBe(0);
  });
});
