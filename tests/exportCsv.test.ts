import fs from 'node:fs';
import path from 'node:path';
import Papa from 'papaparse';
import { describe, expect, it } from 'vitest';
import { buildCompanyDatasetFromCsv } from '../src/data/companyDataService';
import { getExportFilename, sanitizeCsvCell, serializeCompaniesToCsv } from '../src/lib/exportCsv';
import type { Company } from '../src/types/company';

describe('exportCsv', () => {
  it('mitigates CSV formula injection without corrupting legitimate numbers', () => {
    expect(sanitizeCsvCell('=CMD|"/C calc"!A0')).toBe('\'=CMD|"/C calc"!A0');
    expect(sanitizeCsvCell('+1+1')).toBe("'+1+1");
    expect(sanitizeCsvCell('-SUM(A1:A2)')).toBe("'-SUM(A1:A2)");
    expect(sanitizeCsvCell('@SUM(1+1)')).toBe("'@SUM(1+1)");
    expect(sanitizeCsvCell('14200000')).toBe('14200000');
    expect(sanitizeCsvCell('-500')).toBe('-500');
    expect(sanitizeCsvCell('')).toBe('');
  });

  it('generates predictable date-stamped filenames for all export scopes', () => {
    const fixedDate = new Date('2026-12-25T10:00:00.000Z');
    expect(getExportFilename('all', fixedDate)).toBe('filesure-all-companies-2026-12-25.csv');
    expect(getExportFilename('filtered', fixedDate)).toBe(
      'filesure-filtered-companies-2026-12-25.csv',
    );
    expect(getExportFilename('search', fixedDate)).toBe('filesure-search-results-2026-12-25.csv');
  });

  it('handles commas, embedded quotes, newlines, Unicode, and blank values', () => {
    const trickyCompany: Company = {
      company_number: '00123456',
      name: 'Acme, "India"\nHoldings',
      old_name: 'Café Pvt Ltd',
      state: 'Maharashtra',
      incorporated: '2020-01-15',
      status: 'Active',
      paid_up_capital_inr: 1000000,
      raw: {
        company_number: '00123456',
        name: 'Acme, "India"\nHoldings',
        old_name: 'Café Pvt Ltd',
        state: 'Maharashtra',
        incorporated: '2020-01-15',
        status: 'Active',
        paid_up_capital_inr: '1000000',
      },
    };

    const csv = serializeCompaniesToCsv([trickyCompany]);
    expect(csv.startsWith('\uFEFF')).toBe(true);

    const parsed = Papa.parse<Record<string, string>>(csv.replace(/^\uFEFF/, ''), {
      header: true,
    });
    expect(parsed.data).toHaveLength(1);
    expect(parsed.data[0]?.company_number).toBe('00123456');
    expect(parsed.data[0]?.name).toBe('Acme, "India"\nHoldings');
    expect(parsed.data[0]?.old_name).toBe('Café Pvt Ltd');
  });

  it('roundtrips all 600 actual dataset records with original columns preserved', () => {
    const csvPath = path.resolve(process.cwd(), 'public/companies.csv');
    const sourceCsv = fs.readFileSync(csvPath, 'utf8');
    const dataset = buildCompanyDatasetFromCsv(sourceCsv, '/companies.csv');

    const exported = serializeCompaniesToCsv(dataset.companies, dataset.metadata.headers);
    const parsed = Papa.parse<Record<string, string>>(exported.replace(/^\uFEFF/, ''), {
      header: true,
      skipEmptyLines: true,
    });

    expect(parsed.data).toHaveLength(600);
    expect(parsed.meta.fields).toEqual(dataset.metadata.headers);
    expect(parsed.data[0]?.company_number).toBe('U63241UP2023PTC100000');
    expect(parsed.data[0]?.old_name).toBe('');
  });
});
