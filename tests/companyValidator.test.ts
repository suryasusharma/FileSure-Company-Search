import { describe, expect, it } from 'vitest';
import { parseCompaniesCsv } from '../src/data/companyParser';
import { validateCompanyDataset } from '../src/data/companyValidator';

const HEADER = 'company_number,name,old_name,state,incorporated,status,paid_up_capital_inr';

describe('companyValidator', () => {
  it('treats missing optional old_name as valid', () => {
    const csv = [
      HEADER,
      'U63241UP2023PTC100000,Chandika Textiles Private Limited,,Uttar Pradesh,2023-07-22,Strike Off,14200000',
    ].join('\n');

    const { companies, report } = validateCompanyDataset(parseCompaniesCsv(csv));
    expect(companies).toHaveLength(1);
    expect(companies[0]?.old_name).toBeNull();
    expect(report.overview.validRecords).toBe(1);
    expect(report.overview.invalidRecords).toBe(0);
    expect(report.missingByColumn.old_name).toBe(1);
    expect(report.countsBySeverity.error).toBe(0);
  });

  it('flags missing required fields, invalid dates, and invalid numbers', () => {
    const csv = [HEADER, 'U12345MH2020PTC100001,,,Maharashtra,2020-02-30,Active,abc'].join('\n');

    const { companies, report } = validateCompanyDataset(parseCompaniesCsv(csv));
    expect(companies).toHaveLength(0);
    expect(report.overview.invalidRecords).toBe(1);
    expect(
      report.issues.some((i) => i.code === 'MISSING_REQUIRED_FIELD' && i.field === 'name'),
    ).toBe(true);
    expect(report.issues.some((i) => i.code === 'INVALID_DATE')).toBe(true);
    expect(report.issues.some((i) => i.code === 'INVALID_NUMBER')).toBe(true);
  });

  it('retains duplicate company names as warnings and detects duplicate CINs as errors', () => {
    const csv = [
      HEADER,
      'U12345MH2020PTC100001,Shared Name Private Limited,,Maharashtra,2020-01-15,Active,1000000',
      'U12345KA2021PTC100002,Shared Name Private Limited,,Karnataka,2021-03-20,Active,2000000',
      'U12345MH2020PTC100001,Another Name Private Limited,,Delhi,2022-05-10,Active,3000000',
    ].join('\n');

    const { companies, report } = validateCompanyDataset(parseCompaniesCsv(csv));
    expect(companies).toHaveLength(3);
    expect(report.duplicates.companyNames).toHaveLength(1);
    expect(report.duplicates.companyNames[0]?.value).toBe('Shared Name Private Limited');
    expect(report.duplicates.companyNumbers).toHaveLength(1);
    expect(report.duplicates.companyNumbers[0]?.value).toBe('U12345MH2020PTC100001');
  });

  it('handles header-only empty dataset gracefully', () => {
    const { companies, report } = validateCompanyDataset(parseCompaniesCsv(HEADER));
    expect(companies).toHaveLength(0);
    expect(report.overview.totalRecords).toBe(0);
    expect(report.overview.validRecords).toBe(0);
    expect(report.issues.some((i) => i.code === 'EMPTY_DATASET')).toBe(true);
  });
});
