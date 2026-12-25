import fs from 'node:fs';
import path from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { buildCompanyDatasetFromCsv } from '../src/data/companyDataService';
import type { Company } from '../src/types/company';
import { createCompanySearchIndex, searchCompaniesWithIndex } from '../src/lib/search/searchEngine';
import type { CompanySearchIndex } from '../src/lib/search/searchEngine';
import {
  isLikelyCinQuery,
  normalizeCanonicalName,
  normalizeCin,
  normalizeSearchText,
} from '../src/lib/search/searchNormalizer';

describe('searchNormalizer', () => {
  it('normalizes CIN without stripping alphanumeric characters', () => {
    expect(normalizeCin('  u63241up2023ptc100000  ')).toBe('U63241UP2023PTC100000');
  });

  it('distinguishes likely CIN queries from ordinary company names', () => {
    expect(isLikelyCinQuery('U63241UP2023PTC100000')).toBe(true);
    expect(isLikelyCinQuery('100000')).toBe(true);
    expect(isLikelyCinQuery('UP2023PTC')).toBe(true);
    expect(isLikelyCinQuery('Chandika')).toBe(false);
    expect(isLikelyCinQuery('Bluepeak Trading')).toBe(false);
    expect(isLikelyCinQuery('a')).toBe(false);
  });

  it('normalizes legal suffixes only in derived canonical comparison text', () => {
    expect(normalizeCanonicalName('Everline Foods Private Limited')).toBe(
      normalizeCanonicalName('Everline Foods Pvt. Ltd.'),
    );
    expect(normalizeSearchText('  Bluepeak,  Infra-India!  ')).toBe('bluepeak infra india');
  });
});

describe('searchEngine (actual public/companies.csv dataset)', () => {
  let companies: readonly Company[];
  let index: CompanySearchIndex;

  beforeAll(() => {
    const csvPath = path.resolve(process.cwd(), 'public/companies.csv');
    const csvText = fs.readFileSync(csvPath, 'utf8');
    companies = buildCompanyDatasetFromCsv(csvText, '/companies.csv').companies;
    index = createCompanySearchIndex(companies);
  });

  it('returns empty results for empty or whitespace-only queries', () => {
    expect(searchCompaniesWithIndex(index, '')).toEqual([]);
    expect(searchCompaniesWithIndex(index, '    ')).toEqual([]);
  });

  it('does not flood results on a single-character query', () => {
    expect(searchCompaniesWithIndex(index, 'a')).toEqual([]);
    expect(searchCompaniesWithIndex(index, 'c')).toEqual([]);
  });

  it('ranks exact CIN match above all other matches (case-insensitive)', () => {
    const results = searchCompaniesWithIndex(index, '  u63241up2023ptc100000  ');
    expect(results.length).toBeGreaterThanOrEqual(1);
    expect(results[0]?.company.company_number).toBe('U63241UP2023PTC100000');
    expect(results[0]?.matchType).toBe('exact-cin');
    expect(results[0]?.matchedField).toBe('company_number');
  });

  it('supports partial CIN matching', () => {
    const results = searchCompaniesWithIndex(index, '100411');
    expect(results.some((r) => r.company.company_number === 'U91543WB1991PTC100411')).toBe(true);
  });

  it('matches exact current company name and retains all duplicate-name records', () => {
    // Chandika Textiles Private Limited appears 3 times in public/companies.csv
    const results = searchCompaniesWithIndex(index, 'Chandika Textiles Private Limited');
    const exactMatches = results.filter((r) => r.matchType === 'exact-current-name');
    expect(exactMatches).toHaveLength(3);
    const cins = new Set(exactMatches.map((r) => r.company.company_number));
    expect(cins.size).toBe(3);
  });

  it('matches legal suffix variations (Pvt. Ltd. vs Private Limited)', () => {
    const results = searchCompaniesWithIndex(index, 'chandika textiles pvt. ltd.');
    expect(results[0]?.matchType).toBe('exact-current-name');
    expect(results[0]?.company.name).toBe('Chandika Textiles Private Limited');
  });

  it('matches exact former company name and explains the match accurately', () => {
    // U91543WB1991PTC100411 (Quillon Agro India Private Limited) was Everline Foods Pvt Ltd
    const results = searchCompaniesWithIndex(index, 'Everline Foods Pvt Ltd');
    const formerMatch = results.find((r) => r.company.company_number === 'U91543WB1991PTC100411');
    expect(formerMatch).toBeDefined();
    expect(formerMatch?.matchType).toBe('exact-former-name');
    expect(formerMatch?.matchedField).toBe('old_name');
    expect(formerMatch?.matchedValue).toBe('Everline Foods Pvt Ltd');
    expect(formerMatch?.explanation.toLowerCase()).toContain('former');
  });

  it('supports prefix and partial/multi-token matching', () => {
    const prefix = searchCompaniesWithIndex(index, 'Bluepeak Infra');
    expect(prefix[0]?.company.name).toBe('Bluepeak Infra India Limited');
    expect(prefix[0]?.matchType).toBe('current-name-prefix');

    const partial = searchCompaniesWithIndex(index, 'Quillon India');
    expect(partial.some((r) => r.company.name === 'Quillon Agro India Private Limited')).toBe(true);
  });

  it('handles typos via fuzzy matching (missing, swapped, or wrong character)', () => {
    const missingChar = searchCompaniesWithIndex(index, 'Blupeek Infra');
    expect(missingChar.some((r) => r.company.name === 'Bluepeak Infra India Limited')).toBe(true);

    const typoInFormer = searchCompaniesWithIndex(index, 'Evrline Fods');
    expect(typoInFormer.some((r) => r.company.company_number === 'U91543WB1991PTC100411')).toBe(
      true,
    );
  });

  it('produces deterministic ordering across repeated executions', () => {
    const run1 = searchCompaniesWithIndex(index, 'Bluepeak').map((r) => r.company.company_number);
    const run2 = searchCompaniesWithIndex(index, 'Bluepeak').map((r) => r.company.company_number);
    expect(run1).toEqual(run2);
  });

  it('returns empty results gracefully for unmatched or special-character queries', () => {
    expect(searchCompaniesWithIndex(index, 'ZzzNonExistentCorp99999')).toEqual([]);
    expect(searchCompaniesWithIndex(index, '!!!@@@###')).toEqual([]);
  });
});
