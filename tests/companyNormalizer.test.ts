import { describe, expect, it } from 'vitest';
import {
  normalizeComparisonText,
  normalizeHeaderName,
  normalizeOptionalString,
  normalizeWhitespace,
  parseIsoDate,
  parseSafeNumber,
  trimWhitespace,
} from '../src/data/companyNormalizer';

describe('companyNormalizer', () => {
  it('trims leading and trailing whitespace without altering internal spacing', () => {
    expect(trimWhitespace('  FileSure   India  ')).toBe('FileSure   India');
  });

  it('collapses repeated internal whitespace for derived values', () => {
    expect(normalizeWhitespace('  Chandika   Textiles\tPrivate\nLimited  ')).toBe(
      'Chandika Textiles Private Limited',
    );
  });

  it('normalizes empty and whitespace-only optional strings to null', () => {
    expect(normalizeOptionalString('')).toBeNull();
    expect(normalizeOptionalString('   \t ')).toBeNull();
    expect(normalizeOptionalString(null)).toBeNull();
    expect(normalizeOptionalString(undefined)).toBeNull();
    expect(normalizeOptionalString('  Everline Foods Pvt Ltd ')).toBe('Everline Foods Pvt Ltd');
  });

  it('normalizes header names including BOM removal and lowercasing', () => {
    expect(normalizeHeaderName('\uFEFF Company_Number ')).toBe('company_number');
  });

  it('produces case-insensitive comparison keys without removing legal suffixes', () => {
    expect(normalizeComparisonText('  Chandika   Textiles Private Limited ')).toBe(
      'chandika textiles private limited',
    );
    expect(normalizeComparisonText(null)).toBe('');
  });

  it('validates ISO dates accurately and rejects impossible calendar dates', () => {
    expect(parseIsoDate('2023-07-22')).toEqual({ status: 'valid', value: '2023-07-22' });
    expect(parseIsoDate('')).toEqual({ status: 'missing', value: null });
    expect(parseIsoDate('22-07-2023')).toEqual({ status: 'unexpected_format', value: null });
    expect(parseIsoDate('2023-02-30')).toEqual({ status: 'invalid', value: null });
  });

  it('parses numbers safely and flags precision risk above MAX_SAFE_INTEGER', () => {
    expect(parseSafeNumber('14200000')).toEqual({ status: 'valid', value: 14200000 });
    expect(parseSafeNumber('')).toEqual({ status: 'missing', value: null });
    expect(parseSafeNumber('not-a-number')).toEqual({ status: 'invalid', value: null });
    expect(parseSafeNumber('9007199254740993').status).toBe('precision_risk');
  });
});
