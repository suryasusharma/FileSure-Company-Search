import Papa from 'papaparse';
import { COMPANY_CSV_COLUMNS } from '../types/company';
import type { Company } from '../types/company';

export type ExportScope = 'all' | 'filtered' | 'search';

const UTF8_BOM = '\uFEFF';
const FORMULA_TRIGGER_PATTERN = /^[=+\-@\t\r]/;
const NUMERIC_VALUE_PATTERN = /^-?\d+(\.\d+)?$/;

/**
 * Mitigates spreadsheet formula injection (CSV injection) for untrusted text cells
 * beginning with `=`, `+`, `-`, `@`, tab, or CR by prefixing a single quote `'`.
 *
 * Legitimate numeric values (e.g. `14200000`, `-500`) are left untouched so
 * spreadsheet numeric columns are never corrupted.
 */
export function sanitizeCsvCell(value: string): string {
  if (value.length === 0) {
    return value;
  }
  if (NUMERIC_VALUE_PATTERN.test(value)) {
    return value;
  }
  if (FORMULA_TRIGGER_PATTERN.test(value)) {
    return `'${value}`;
  }
  return value;
}

/**
 * Formats a predictable, date-stamped CSV filename without raw search queries.
 */
export function getExportFilename(scope: ExportScope, date: Date = new Date()): string {
  const isoDate = date.toISOString().slice(0, 10);
  if (scope === 'all') {
    return `filesure-all-companies-${isoDate}.csv`;
  }
  if (scope === 'filtered') {
    return `filesure-filtered-companies-${isoDate}.csv`;
  }
  return `filesure-search-results-${isoDate}.csv`;
}

/**
 * Serializes company records into RFC 4180 UTF-8 CSV (with Excel-friendly BOM).
 * Uses `company.raw` as the authoritative source so every original column and
 * blank value is preserved verbatim.
 */
export function serializeCompaniesToCsv(
  companies: readonly Company[],
  columns: readonly string[] = COMPANY_CSV_COLUMNS,
): string {
  const orderedColumns = columns.length > 0 ? [...columns] : [...COMPANY_CSV_COLUMNS];

  const dataRows = companies.map((company) => {
    const rawRecord = company.raw as unknown as Record<string, string>;
    return orderedColumns.map((column) => sanitizeCsvCell(rawRecord[column] ?? ''));
  });

  const csvBody = Papa.unparse(
    {
      fields: orderedColumns,
      data: dataRows,
    },
    {
      header: true,
      quotes: false,
      newline: '\n',
    },
  );

  return `${UTF8_BOM}${csvBody}`;
}

/**
 * Triggers a browser download of the specified company records as a UTF-8 CSV file.
 * Cleans up the created Blob object URL after initiation.
 */
export function downloadCompaniesCsv(
  companies: readonly Company[],
  scope: ExportScope,
  columns: readonly string[] = COMPANY_CSV_COLUMNS,
): string {
  if (companies.length === 0) {
    throw new Error('Cannot export an empty set of company records.');
  }

  const csvContent = serializeCompaniesToCsv(companies, columns);
  const filename = getExportFilename(scope);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const objectUrl = URL.createObjectURL(blob);

  try {
    const link = document.createElement('a');
    link.href = objectUrl;
    link.setAttribute('download', filename);
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } finally {
    window.setTimeout(() => {
      URL.revokeObjectURL(objectUrl);
    }, 1000);
  }

  return filename;
}
