import type { CompanyDataset } from './companyDatasetTypes';
import { parseCompaniesCsv } from './companyParser';
import { validateCompanyDataset } from './companyValidator';

export const DEFAULT_COMPANIES_CSV_URL = '/companies.csv';

let cachedDatasetPromise: Promise<CompanyDataset> | null = null;
let cachedSourceUrl: string | null = null;

/**
 * Pure helper to parse and validate CSV text into a complete `CompanyDataset`.
 */
export function buildCompanyDatasetFromCsv(
  csvText: string,
  sourceUrl: string = DEFAULT_COMPANIES_CSV_URL,
): CompanyDataset {
  const parseResult = parseCompaniesCsv(csvText);

  if (!parseResult.isHeaderValid && parseResult.rows.length === 0 && csvText.trim().length > 0) {
    throw new Error(
      `Invalid CSV headers in ${sourceUrl}. Missing: ${parseResult.missingHeaders.join(', ')}.`,
    );
  }

  const { companies, report } = validateCompanyDataset(parseResult);

  return {
    companies,
    validation: report,
    metadata: {
      sourceUrl,
      loadedAt: new Date().toISOString(),
      totalRecords: report.overview.totalRecords,
      validRecords: report.overview.validRecords,
      invalidRecords: report.overview.invalidRecords,
      distinctStates: report.categories.states.length,
      distinctStatuses: report.categories.statuses.length,
      recordsWithOldName: report.overview.recordsWithOldName,
      warningCount: report.countsBySeverity.warning,
      errorCount: report.countsBySeverity.error,
      infoCount: report.countsBySeverity.info,
      headers: parseResult.headers,
    },
  };
}

/**
 * Fetches, parses, and validates the company dataset from the runtime public URL.
 *
 * Uses single-flight in-memory caching so multiple mounts or renders do not
 * trigger duplicate network requests or repeated parsing.
 */
export async function loadCompanyDataset(
  sourceUrl: string = DEFAULT_COMPANIES_CSV_URL,
): Promise<CompanyDataset> {
  if (cachedDatasetPromise && cachedSourceUrl === sourceUrl) {
    return cachedDatasetPromise;
  }

  cachedSourceUrl = sourceUrl;
  const request = (async (): Promise<CompanyDataset> => {
    const response = await fetch(sourceUrl);
    if (!response.ok) {
      throw new Error(
        `Failed to load company dataset from ${sourceUrl} (HTTP ${String(response.status)}).`,
      );
    }
    const csvText = await response.text();
    return buildCompanyDatasetFromCsv(csvText, sourceUrl);
  })();

  cachedDatasetPromise = request;

  try {
    return await request;
  } catch (error) {
    // Do not poison the cache after a failed fetch or parse error
    if (cachedDatasetPromise === request) {
      cachedDatasetPromise = null;
      cachedSourceUrl = null;
    }
    throw error;
  }
}

/**
 * Clears the in-memory cached dataset promise. Useful for retries and tests.
 */
export function clearCompanyDatasetCache(): void {
  cachedDatasetPromise = null;
  cachedSourceUrl = null;
}
