import { describe, expect, it } from 'vitest';
import { parseCompaniesCsv } from '../src/data/companyParser';

const HEADER = 'company_number,name,old_name,state,incorporated,status,paid_up_capital_inr';

describe('companyParser', () => {
  it('parses normal records and preserves exact field values', () => {
    const csv = [
      HEADER,
      'U63241UP2023PTC100000,Chandika Textiles Private Limited,,Uttar Pradesh,2023-07-22,Strike Off,14200000',
      'U91543WB1991PTC100411,Quillon Agro India Private Limited,Everline Foods Pvt Ltd,West Bengal,1991-10-04,Active,47400000',
    ].join('\n');

    const result = parseCompaniesCsv(csv);
    expect(result.isHeaderValid).toBe(true);
    expect(result.rows).toHaveLength(2);
    expect(result.rows[0]?.rowNumber).toBe(2);
    expect(result.rows[0]?.raw.company_number).toBe('U63241UP2023PTC100000');
    expect(result.rows[0]?.raw.old_name).toBe('');
    expect(result.rows[1]?.raw.old_name).toBe('Everline Foods Pvt Ltd');
    expect(result.parseIssues).toHaveLength(0);
  });

  it('handles quoted fields containing commas and escaped quotes', () => {
    const csv = [
      HEADER,
      'U12345MH2020PTC100001,"Acme, ""India"" Holdings Private Limited","Old, Name Pvt Ltd",Maharashtra,2020-01-15,Active,5000000',
    ].join('\n');

    const result = parseCompaniesCsv(csv);
    expect(result.rows).toHaveLength(1);
    expect(result.rows[0]?.raw.name).toBe('Acme, "India" Holdings Private Limited');
    expect(result.rows[0]?.raw.old_name).toBe('Old, Name Pvt Ltd');
  });

  it('reports empty CSV input cleanly', () => {
    const result = parseCompaniesCsv('   \n  ');
    expect(result.rows).toHaveLength(0);
    expect(result.isHeaderValid).toBe(false);
    expect(result.parseIssues.some((i) => i.code === 'EMPTY_DATASET')).toBe(true);
  });

  it('reports missing required headers', () => {
    const csv = 'company_number,name,state\nU12345MH2020PTC100001,Test Co,Maharashtra';
    const result = parseCompaniesCsv(csv);
    expect(result.isHeaderValid).toBe(false);
    expect(result.missingHeaders).toContain('incorporated');
    expect(result.missingHeaders).toContain('paid_up_capital_inr');
    expect(result.parseIssues.some((i) => i.code === 'MISSING_REQUIRED_HEADER')).toBe(true);
  });

  it('preserves unexpected columns separately with a warning', () => {
    const csv = [
      `${HEADER},extra_note`,
      'U12345MH2020PTC100001,Test Co,,Maharashtra,2020-01-15,Active,5000000,verified',
    ].join('\n');

    const result = parseCompaniesCsv(csv);
    expect(result.isHeaderValid).toBe(true);
    expect(result.unexpectedHeaders).toEqual(['extra_note']);
    expect(result.rows[0]?.extraColumns).toEqual({ extra_note: 'verified' });
    expect(result.parseIssues.some((i) => i.code === 'UNEXPECTED_HEADER')).toBe(true);
  });

  it('reports malformed rows without throwing', () => {
    const csv = [HEADER, 'U12345MH2020PTC100001,Valid Co,,Maharashtra,2020-01-15,Active'].join(
      '\n',
    );

    const result = parseCompaniesCsv(csv);
    expect(result.parseIssues.some((i) => i.code === 'MALFORMED_ROW')).toBe(true);
    expect(result.rows).toHaveLength(1);
  });
});
