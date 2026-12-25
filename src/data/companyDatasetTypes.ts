import type { Company, CompanyCsvColumn, CompanyCsvRow } from '../types/company';

/**
 * Severity levels for dataset validation findings.
 */
export type ValidationSeverity = 'error' | 'warning' | 'info';

/**
 * Machine-readable categories for record-level and dataset-level issues.
 */
export type ValidationIssueCode =
  | 'EMPTY_DATASET'
  | 'MISSING_REQUIRED_HEADER'
  | 'UNEXPECTED_HEADER'
  | 'MALFORMED_ROW'
  | 'MISSING_REQUIRED_FIELD'
  | 'MISSING_OPTIONAL_FIELD'
  | 'DUPLICATE_COMPANY_NUMBER'
  | 'DUPLICATE_COMPANY_NAME'
  | 'SHARED_OLD_NAME'
  | 'OLD_NAME_MATCHES_OTHER_CURRENT_NAME'
  | 'INVALID_DATE'
  | 'UNEXPECTED_DATE_FORMAT'
  | 'INVALID_NUMBER'
  | 'NUMBER_PRECISION_RISK'
  | 'NEGATIVE_CAPITAL';

/**
 * A single structured finding retained for auditing and diagnostics.
 */
export interface ValidationIssue {
  readonly severity: ValidationSeverity;
  readonly code: ValidationIssueCode;
  readonly message: string;
  /** 1-based CSV line number (header is line 1; first data row is line 2). */
  readonly rowNumber?: number;
  readonly field?: CompanyCsvColumn | (string & {});
  readonly companyNumber?: string;
  readonly value?: string;
}

/**
 * A parsed CSV row retaining its original 1-based line number and any extra columns.
 */
export interface ParsedCompanyRow {
  readonly rowNumber: number;
  readonly raw: CompanyCsvRow;
  readonly extraColumns: Readonly<Record<string, string>>;
}

/**
 * Result produced by `parseCompaniesCsv`.
 */
export interface ParseCompaniesResult {
  readonly rows: readonly ParsedCompanyRow[];
  readonly headers: readonly string[];
  readonly missingHeaders: readonly CompanyCsvColumn[];
  readonly unexpectedHeaders: readonly string[];
  readonly parseIssues: readonly ValidationIssue[];
  readonly isHeaderValid: boolean;
}

/**
 * Duplicate entry summary (value mapped to 1-based CSV row numbers).
 */
export interface DuplicateGroup {
  readonly value: string;
  readonly rowNumbers: readonly number[];
  readonly count: number;
}

/**
 * Structured dataset quality report returned by `validateCompanyDataset`.
 */
export interface CompanyValidationReport {
  readonly overview: {
    readonly totalRecords: number;
    readonly validRecords: number;
    readonly invalidRecords: number;
    readonly distinctCompanyNumbers: number;
    readonly distinctCompanyNames: number;
    readonly recordsWithOldName: number;
  };
  readonly missingByColumn: Readonly<Record<CompanyCsvColumn, number>>;
  readonly duplicates: {
    readonly companyNumbers: readonly DuplicateGroup[];
    readonly companyNames: readonly DuplicateGroup[];
    readonly sharedOldNames: readonly DuplicateGroup[];
    readonly oldNameMatchesOtherCurrentNameCount: number;
  };
  readonly categories: {
    readonly states: readonly string[];
    readonly stateCounts: Readonly<Record<string, number>>;
    readonly statuses: readonly string[];
    readonly statusCounts: Readonly<Record<string, number>>;
  };
  readonly dates: {
    readonly missing: number;
    readonly invalid: number;
    readonly unexpectedFormat: number;
  };
  readonly numerics: {
    readonly missing: number;
    readonly invalid: number;
    readonly precisionRisk: number;
  };
  readonly issues: readonly ValidationIssue[];
  readonly countsBySeverity: {
    readonly error: number;
    readonly warning: number;
    readonly info: number;
  };
}

/**
 * Concise metadata derived from the loaded dataset for UI summaries.
 */
export interface CompanyDatasetMetadata {
  readonly sourceUrl: string;
  readonly loadedAt: string;
  readonly totalRecords: number;
  readonly validRecords: number;
  readonly invalidRecords: number;
  readonly distinctStates: number;
  readonly distinctStatuses: number;
  readonly recordsWithOldName: number;
  readonly warningCount: number;
  readonly errorCount: number;
  readonly infoCount: number;
  readonly headers: readonly string[];
}

/**
 * Complete result returned by `loadCompanyDataset`.
 */
export interface CompanyDataset {
  readonly companies: readonly Company[];
  readonly metadata: CompanyDatasetMetadata;
  readonly validation: CompanyValidationReport;
}
