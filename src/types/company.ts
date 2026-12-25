/**
 * Authoritative column names from `public/companies.csv`.
 * Preserved verbatim to guarantee lossless parsing, filtering, and CSV export.
 */
export const COMPANY_CSV_COLUMNS = [
  'company_number',
  'name',
  'old_name',
  'state',
  'incorporated',
  'status',
  'paid_up_capital_inr',
] as const;

export type CompanyCsvColumn = (typeof COMPANY_CSV_COLUMNS)[number];

/**
 * Known company status values observed in the supplied dataset.
 * The fallback `(string & {})` keeps autocomplete strict without discarding
 * unexpected values if another valid CSV row is encountered.
 */
export type KnownCompanyStatus = 'Active' | 'Amalgamated' | 'Strike Off' | 'Under Liquidation';

export type CompanyStatus = KnownCompanyStatus | (string & {});

/**
 * Raw string representation of a single row from `public/companies.csv`.
 * Keeps every original column unmodified for lossless export and auditing.
 */
export interface CompanyCsvRow {
  readonly company_number: string;
  readonly name: string;
  readonly old_name: string;
  readonly state: string;
  readonly incorporated: string;
  readonly status: string;
  readonly paid_up_capital_inr: string;
}

/**
 * Typed domain representation of an Indian company record.
 * Integration and parsing will be implemented in Stage 2.
 */
export interface Company {
  readonly company_number: string;
  readonly name: string;
  readonly old_name: string | null;
  readonly state: string;
  readonly incorporated: string;
  readonly status: CompanyStatus;
  readonly paid_up_capital_inr: number;
  readonly raw: CompanyCsvRow;
}
