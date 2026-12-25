/**
 * Safe data normalization utilities for Stage 2.
 *
 * IMPORTANT:
 * - Never overwrite displayed original company names, legal suffixes, or CINs.
 * - Use derived values only for comparison, parsing, and validation.
 */

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const NUMERIC_PATTERN = /^-?\d+(\.\d+)?$/;

/**
 * Trims leading and trailing whitespace from a string.
 */
export function trimWhitespace(value: string): string {
  return value.trim();
}

/**
 * Trims leading/trailing whitespace and collapses repeated internal whitespace
 * into a single space. Intended for derived comparison values or clean display
 * where original formatting is retained separately.
 */
export function normalizeWhitespace(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

/**
 * Converts empty or whitespace-only strings to `null`; otherwise returns the
 * trimmed string.
 */
export function normalizeOptionalString(value: string | null | undefined): string | null {
  if (value == null) {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length === 0 ? null : trimmed;
}

/**
 * Normalizes a CSV header name for case-insensitive mapping without mutating
 * the original header array.
 */
export function normalizeHeaderName(header: string): string {
  return header
    .replace(/^\uFEFF/, '')
    .trim()
    .toLowerCase();
}

/**
 * Produces a lowercase, whitespace-normalized comparison key.
 * Does NOT strip legal suffixes or alter the original stored value.
 */
export function normalizeComparisonText(value: string | null | undefined): string {
  if (value == null) {
    return '';
  }
  return normalizeWhitespace(value).toLowerCase();
}

export interface ParsedDateResult {
  readonly status: 'valid' | 'missing' | 'unexpected_format' | 'invalid';
  readonly value: string | null;
}

/**
 * Safely validates and parses an ISO `YYYY-MM-DD` date string without timezone drift.
 */
export function parseIsoDate(rawValue: string | null | undefined): ParsedDateResult {
  const normalized = normalizeOptionalString(rawValue);
  if (normalized === null) {
    return { status: 'missing', value: null };
  }

  const match = ISO_DATE_PATTERN.exec(normalized);
  if (!match) {
    return { status: 'unexpected_format', value: null };
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const utcDate = new Date(Date.UTC(year, month - 1, day));
  const isRealCalendarDate =
    utcDate.getUTCFullYear() === year &&
    utcDate.getUTCMonth() === month - 1 &&
    utcDate.getUTCDate() === day;

  if (!isRealCalendarDate) {
    return { status: 'invalid', value: null };
  }

  return { status: 'valid', value: normalized };
}

export interface ParsedNumberResult {
  readonly status: 'valid' | 'missing' | 'invalid' | 'precision_risk';
  readonly value: number | null;
}

/**
 * Safely parses a numeric string (e.g. `paid_up_capital_inr`) and checks
 * JavaScript safe-integer precision for integer strings.
 */
export function parseSafeNumber(rawValue: string | null | undefined): ParsedNumberResult {
  const normalized = normalizeOptionalString(rawValue);
  if (normalized === null) {
    return { status: 'missing', value: null };
  }

  if (!NUMERIC_PATTERN.test(normalized)) {
    return { status: 'invalid', value: null };
  }

  const parsed = Number(normalized);
  if (!Number.isFinite(parsed)) {
    return { status: 'invalid', value: null };
  }

  const isIntegerString = !normalized.includes('.');
  if (isIntegerString && !Number.isSafeInteger(parsed)) {
    return { status: 'precision_risk', value: parsed };
  }

  return { status: 'valid', value: parsed };
}
