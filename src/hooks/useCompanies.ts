import { useCallback, useEffect, useState } from 'react';
import type { Company } from '../types/company';
import type { CompanyDatasetMetadata, CompanyValidationReport } from '../data/companyDatasetTypes';
import {
  clearCompanyDatasetCache,
  DEFAULT_COMPANIES_CSV_URL,
  loadCompanyDataset,
} from '../data/companyDataService';

export interface UseCompaniesResult {
  readonly companies: readonly Company[];
  readonly metadata: CompanyDatasetMetadata | null;
  readonly validation: CompanyValidationReport | null;
  readonly isLoading: boolean;
  readonly error: string | null;
  readonly reload: () => void;
}

/**
 * Shared React hook for loading and caching the company dataset once per app lifecycle.
 * Prevents stale state updates if the consuming component unmounts while loading.
 */
export function useCompanies(sourceUrl: string = DEFAULT_COMPANIES_CSV_URL): UseCompaniesResult {
  const [companies, setCompanies] = useState<readonly Company[]>([]);
  const [metadata, setMetadata] = useState<CompanyDatasetMetadata | null>(null);
  const [validation, setValidation] = useState<CompanyValidationReport | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState<number>(0);

  useEffect(() => {
    let isActive = true;

    loadCompanyDataset(sourceUrl)
      .then((dataset) => {
        if (!isActive) return;
        setCompanies(dataset.companies);
        setMetadata(dataset.metadata);
        setValidation(dataset.validation);
        setError(null);
        setIsLoading(false);
      })
      .catch((err: unknown) => {
        if (!isActive) return;
        const message =
          err instanceof Error ? err.message : 'An unexpected error occurred while loading data.';
        setError(message);
        setCompanies([]);
        setMetadata(null);
        setValidation(null);
        setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [sourceUrl, attempt]);

  const reload = useCallback(() => {
    clearCompanyDatasetCache();
    setIsLoading(true);
    setError(null);
    setAttempt((prev) => prev + 1);
  }, []);

  return { companies, metadata, validation, isLoading, error, reload };
}
