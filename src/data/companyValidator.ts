import { COMPANY_CSV_COLUMNS } from '../types/company';
import type { Company, CompanyCsvColumn } from '../types/company';
import type {
  CompanyValidationReport,
  DuplicateGroup,
  ParseCompaniesResult,
  ValidationIssue,
} from './companyDatasetTypes';
import {
  normalizeComparisonText,
  normalizeOptionalString,
  parseIsoDate,
  parseSafeNumber,
  trimWhitespace,
} from './companyNormalizer';

export interface ValidateDatasetOutput {
  readonly companies: readonly Company[];
  readonly report: CompanyValidationReport;
}

const REQUIRED_COLUMNS: readonly CompanyCsvColumn[] = [
  'company_number',
  'name',
  'state',
  'incorporated',
  'status',
  'paid_up_capital_inr',
];

function collectDuplicateGroups(map: Map<string, number[]>): DuplicateGroup[] {
  const groups: DuplicateGroup[] = [];
  for (const [value, rowNumbers] of map.entries()) {
    if (rowNumbers.length > 1) {
      groups.push({ value, rowNumbers, count: rowNumbers.length });
    }
  }
  return groups.sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
}

function recordKey(map: Map<string, number[]>, key: string, rowNumber: number): void {
  const existing = map.get(key);
  if (existing) {
    existing.push(rowNumber);
  } else {
    map.set(key, [rowNumber]);
  }
}

/**
 * Validates parsed CSV rows, converts valid rows into typed `Company` objects,
 * and produces a structured quality report separating critical errors, warnings,
 * and informational observations.
 *
 * Original values (including duplicate names and former names) are preserved
 * and never silently modified or dropped.
 */
export function validateCompanyDataset(parseResult: ParseCompaniesResult): ValidateDatasetOutput {
  const issues: ValidationIssue[] = [...parseResult.parseIssues];

  const missingByColumn: Record<CompanyCsvColumn, number> = {
    company_number: 0,
    name: 0,
    old_name: 0,
    state: 0,
    incorporated: 0,
    status: 0,
    paid_up_capital_inr: 0,
  };

  const cinRows = new Map<string, number[]>();
  const nameRows = new Map<string, number[]>();
  const oldNameRows = new Map<string, number[]>();
  const currentNamesSet = new Set<string>();
  const stateCounts: Record<string, number> = {};
  const statusCounts: Record<string, number> = {};

  let invalidDateCount = 0;
  let unexpectedDateFormatCount = 0;
  let missingDateCount = 0;
  let missingNumberCount = 0;
  let invalidNumberCount = 0;
  let precisionRiskCount = 0;
  let recordsWithOldName = 0;
  let validRecords = 0;
  let invalidRecords = 0;

  // Map rows flagged by parser-level malformed row errors
  const malformedRowNumbers = new Set<number>();
  for (const issue of parseResult.parseIssues) {
    if (issue.code === 'MALFORMED_ROW' && typeof issue.rowNumber === 'number') {
      malformedRowNumbers.add(issue.rowNumber);
    }
  }

  const companies: Company[] = [];

  for (const parsedRow of parseResult.rows) {
    const { rowNumber, raw } = parsedRow;
    let rowHasError = malformedRowNumbers.has(rowNumber);

    for (const col of COMPANY_CSV_COLUMNS) {
      if (trimWhitespace(raw[col]).length === 0) {
        missingByColumn[col] += 1;
      }
    }

    const cin = normalizeOptionalString(raw.company_number);
    const name = normalizeOptionalString(raw.name);
    const oldName = normalizeOptionalString(raw.old_name);
    const state = normalizeOptionalString(raw.state);
    const status = normalizeOptionalString(raw.status);

    for (const col of REQUIRED_COLUMNS) {
      if (trimWhitespace(raw[col]).length === 0) {
        rowHasError = true;
        issues.push({
          severity: 'error',
          code: 'MISSING_REQUIRED_FIELD',
          rowNumber,
          field: col,
          companyNumber: cin ?? undefined,
          message: `Missing required field "${col}" at row ${String(rowNumber)}.`,
        });
      }
    }

    if (cin !== null) {
      recordKey(cinRows, cin, rowNumber);
    }

    if (name !== null) {
      recordKey(nameRows, name, rowNumber);
      currentNamesSet.add(normalizeComparisonText(name));
    }

    if (oldName !== null) {
      recordsWithOldName += 1;
      recordKey(oldNameRows, oldName, rowNumber);
    }

    if (state !== null) {
      stateCounts[state] = (stateCounts[state] ?? 0) + 1;
    }

    if (status !== null) {
      statusCounts[status] = (statusCounts[status] ?? 0) + 1;
    }

    // Date validation
    const dateResult = parseIsoDate(raw.incorporated);
    if (dateResult.status === 'missing') {
      missingDateCount += 1;
    } else if (dateResult.status === 'unexpected_format') {
      unexpectedDateFormatCount += 1;
      rowHasError = true;
      issues.push({
        severity: 'error',
        code: 'UNEXPECTED_DATE_FORMAT',
        rowNumber,
        field: 'incorporated',
        companyNumber: cin ?? undefined,
        value: raw.incorporated,
        message: `Unexpected date format "${raw.incorporated}" at row ${String(rowNumber)} (expected YYYY-MM-DD).`,
      });
    } else if (dateResult.status === 'invalid') {
      invalidDateCount += 1;
      rowHasError = true;
      issues.push({
        severity: 'error',
        code: 'INVALID_DATE',
        rowNumber,
        field: 'incorporated',
        companyNumber: cin ?? undefined,
        value: raw.incorporated,
        message: `Invalid calendar date "${raw.incorporated}" at row ${String(rowNumber)}.`,
      });
    }

    // Numeric validation
    const numberResult = parseSafeNumber(raw.paid_up_capital_inr);
    if (numberResult.status === 'missing') {
      missingNumberCount += 1;
    } else if (numberResult.status === 'invalid') {
      invalidNumberCount += 1;
      rowHasError = true;
      issues.push({
        severity: 'error',
        code: 'INVALID_NUMBER',
        rowNumber,
        field: 'paid_up_capital_inr',
        companyNumber: cin ?? undefined,
        value: raw.paid_up_capital_inr,
        message: `Invalid numeric value "${raw.paid_up_capital_inr}" for paid_up_capital_inr at row ${String(rowNumber)}.`,
      });
    } else if (numberResult.status === 'precision_risk') {
      precisionRiskCount += 1;
      issues.push({
        severity: 'warning',
        code: 'NUMBER_PRECISION_RISK',
        rowNumber,
        field: 'paid_up_capital_inr',
        companyNumber: cin ?? undefined,
        value: raw.paid_up_capital_inr,
        message: `Value "${raw.paid_up_capital_inr}" exceeds JavaScript safe integer range at row ${String(rowNumber)}; raw string preserved.`,
      });
    } else if (numberResult.value !== null && numberResult.value < 0) {
      issues.push({
        severity: 'warning',
        code: 'NEGATIVE_CAPITAL',
        rowNumber,
        field: 'paid_up_capital_inr',
        companyNumber: cin ?? undefined,
        value: raw.paid_up_capital_inr,
        message: `Negative paid-up capital "${raw.paid_up_capital_inr}" at row ${String(rowNumber)}.`,
      });
    }

    if (rowHasError) {
      invalidRecords += 1;
    } else {
      validRecords += 1;
      companies.push({
        company_number: cin ?? '',
        name: name ?? '',
        old_name: oldName,
        state: state ?? '',
        incorporated: dateResult.value ?? trimWhitespace(raw.incorporated),
        status: status ?? '',
        paid_up_capital_inr: numberResult.value ?? 0,
        raw,
      });
    }
  }

  // Duplicate company numbers (critical error)
  const duplicateCompanyNumbers = collectDuplicateGroups(cinRows);
  for (const group of duplicateCompanyNumbers) {
    issues.push({
      severity: 'error',
      code: 'DUPLICATE_COMPANY_NUMBER',
      field: 'company_number',
      companyNumber: group.value,
      value: group.value,
      message: `Duplicate company_number "${group.value}" appears on rows ${group.rowNumbers.join(', ')}.`,
    });
  }

  // Duplicate current company names (warning — retained intentionally!)
  const duplicateCompanyNames = collectDuplicateGroups(nameRows);
  for (const group of duplicateCompanyNames) {
    issues.push({
      severity: 'warning',
      code: 'DUPLICATE_COMPANY_NAME',
      field: 'name',
      value: group.value,
      message: `Current name "${group.value}" is shared by ${String(group.count)} distinct records (rows ${group.rowNumbers.join(', ')}).`,
    });
  }

  // Shared old_name values (informational)
  const sharedOldNames = collectDuplicateGroups(oldNameRows);
  for (const group of sharedOldNames) {
    issues.push({
      severity: 'info',
      code: 'SHARED_OLD_NAME',
      field: 'old_name',
      value: group.value,
      message: `Former name "${group.value}" appears on ${String(group.count)} records (rows ${group.rowNumbers.join(', ')}).`,
    });
  }

  // Former names matching another record's current name (informational for Stage 3 ranking)
  let oldNameMatchesOtherCurrentNameCount = 0;
  for (const oldName of oldNameRows.keys()) {
    if (currentNamesSet.has(normalizeComparisonText(oldName))) {
      oldNameMatchesOtherCurrentNameCount += 1;
    }
  }
  if (oldNameMatchesOtherCurrentNameCount > 0) {
    issues.push({
      severity: 'info',
      code: 'OLD_NAME_MATCHES_OTHER_CURRENT_NAME',
      field: 'old_name',
      message: `${String(oldNameMatchesOtherCurrentNameCount)} distinct former names also appear verbatim as another company's current name.`,
    });
  }

  let errorCount = 0;
  let warningCount = 0;
  let infoCount = 0;
  for (const issue of issues) {
    if (issue.severity === 'error') errorCount += 1;
    else if (issue.severity === 'warning') warningCount += 1;
    else infoCount += 1;
  }

  const states = Object.keys(stateCounts).sort((a, b) => a.localeCompare(b));
  const statuses = Object.keys(statusCounts).sort((a, b) => a.localeCompare(b));

  return {
    companies,
    report: {
      overview: {
        totalRecords: parseResult.rows.length,
        validRecords,
        invalidRecords,
        distinctCompanyNumbers: cinRows.size,
        distinctCompanyNames: nameRows.size,
        recordsWithOldName,
      },
      missingByColumn,
      duplicates: {
        companyNumbers: duplicateCompanyNumbers,
        companyNames: duplicateCompanyNames,
        sharedOldNames,
        oldNameMatchesOtherCurrentNameCount,
      },
      categories: {
        states,
        stateCounts,
        statuses,
        statusCounts,
      },
      dates: {
        missing: missingDateCount,
        invalid: invalidDateCount,
        unexpectedFormat: unexpectedDateFormatCount,
      },
      numerics: {
        missing: missingNumberCount,
        invalid: invalidNumberCount,
        precisionRisk: precisionRiskCount,
      },
      issues,
      countsBySeverity: {
        error: errorCount,
        warning: warningCount,
        info: infoCount,
      },
    },
  };
}
