import Papa from 'papaparse';
import { COMPANY_CSV_COLUMNS } from '../types/company';
import type { CompanyCsvColumn, CompanyCsvRow } from '../types/company';
import type {
  ParseCompaniesResult,
  ParsedCompanyRow,
  ValidationIssue,
} from './companyDatasetTypes';
import { normalizeHeaderName } from './companyNormalizer';

/**
 * Reads a CSV cell value strictly as a string.
 */
function readStringField(record: Record<string, unknown>, key: string): string {
  const raw = record[key];
  return typeof raw === 'string' ? raw : '';
}

/**
 * Parses CSV text into raw `CompanyCsvRow` records using PapaParse (RFC 4180).
 *
 * Handles:
 * - Commas inside quoted fields
 * - Escaped quotation marks (`""`)
 * - Empty cells and optional `old_name`
 * - UTF-8 text and optional BOM
 * - Header-based mapping with missing/unexpected column diagnostics
 * - Malformed row reporting without crashing or silently discarding rows
 */
export function parseCompaniesCsv(csvText: string): ParseCompaniesResult {
  const parseIssues: ValidationIssue[] = [];
  const trimmedInput = csvText.replace(/^\uFEFF/, '');

  if (trimmedInput.trim().length === 0) {
    parseIssues.push({
      severity: 'info',
      code: 'EMPTY_DATASET',
      message: 'CSV input is empty.',
    });
    return {
      rows: [],
      headers: [],
      missingHeaders: [...COMPANY_CSV_COLUMNS],
      unexpectedHeaders: [],
      parseIssues,
      isHeaderValid: false,
    };
  }

  const parsed = Papa.parse<Record<string, unknown>>(trimmedInput, {
    header: true,
    skipEmptyLines: 'greedy',
    dynamicTyping: false,
    transformHeader: (header) => header.replace(/^\uFEFF/, '').trim(),
  });

  const headers = parsed.meta.fields ?? [];
  const headerByNormalized = new Map<string, string>();
  for (const header of headers) {
    headerByNormalized.set(normalizeHeaderName(header), header);
  }

  const expectedNormalized = new Set<string>(COMPANY_CSV_COLUMNS.map((c) => c.toLowerCase()));
  const missingHeaders: CompanyCsvColumn[] = [];
  for (const column of COMPANY_CSV_COLUMNS) {
    if (!headerByNormalized.has(column.toLowerCase())) {
      missingHeaders.push(column);
      parseIssues.push({
        severity: 'error',
        code: 'MISSING_REQUIRED_HEADER',
        field: column,
        message: `Missing required CSV header "${column}".`,
      });
    }
  }

  const unexpectedHeaders: string[] = [];
  for (const header of headers) {
    if (header.length > 0 && !expectedNormalized.has(normalizeHeaderName(header))) {
      unexpectedHeaders.push(header);
      parseIssues.push({
        severity: 'warning',
        code: 'UNEXPECTED_HEADER',
        field: header,
        message: `Unexpected CSV header "${header}" detected; values preserved separately.`,
      });
    }
  }

  // Record PapaParse-level errors (malformed quotes, field count mismatches, etc.)
  for (const err of parsed.errors) {
    const rowNumber = typeof err.row === 'number' ? err.row + 2 : undefined;
    parseIssues.push({
      severity: 'error',
      code: 'MALFORMED_ROW',
      rowNumber,
      message: err.message,
    });
  }

  const rows: ParsedCompanyRow[] = parsed.data.map((record, index) => {
    const rowNumber = index + 2;
    const raw: CompanyCsvRow = {
      company_number: readStringField(
        record,
        headerByNormalized.get('company_number') ?? 'company_number',
      ),
      name: readStringField(record, headerByNormalized.get('name') ?? 'name'),
      old_name: readStringField(record, headerByNormalized.get('old_name') ?? 'old_name'),
      state: readStringField(record, headerByNormalized.get('state') ?? 'state'),
      incorporated: readStringField(
        record,
        headerByNormalized.get('incorporated') ?? 'incorporated',
      ),
      status: readStringField(record, headerByNormalized.get('status') ?? 'status'),
      paid_up_capital_inr: readStringField(
        record,
        headerByNormalized.get('paid_up_capital_inr') ?? 'paid_up_capital_inr',
      ),
    };

    const extraColumns: Record<string, string> = {};
    for (const extraHeader of unexpectedHeaders) {
      extraColumns[extraHeader] = readStringField(record, extraHeader);
    }

    return { rowNumber, raw, extraColumns };
  });

  if (rows.length === 0 && missingHeaders.length === 0) {
    parseIssues.push({
      severity: 'info',
      code: 'EMPTY_DATASET',
      message: 'CSV contains headers but zero company records.',
    });
  }

  return {
    rows,
    headers,
    missingHeaders,
    unexpectedHeaders,
    parseIssues,
    isHeaderValid: missingHeaders.length === 0,
  };
}
