import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { clearCompanyDatasetCache } from '../src/data/companyDataService';
import { useCompanies } from '../src/hooks/useCompanies';

const SAMPLE_CSV = [
  'company_number,name,old_name,state,incorporated,status,paid_up_capital_inr',
  'U63241UP2023PTC100000,Chandika Textiles Private Limited,,Uttar Pradesh,2023-07-22,Strike Off,14200000',
].join('\n');

describe('useCompanies', () => {
  afterEach(() => {
    clearCompanyDatasetCache();
    vi.restoreAllMocks();
  });

  it('exposes loading state and then resolves loaded companies', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(SAMPLE_CSV, { status: 200 })));

    const { result } = renderHook(() => useCompanies('/companies.csv'));

    expect(result.current.isLoading).toBe(true);

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.error).toBeNull();
    expect(result.current.companies).toHaveLength(1);
    expect(result.current.metadata?.totalRecords).toBe(1);
  });

  it('exposes error state when dataset request fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response('Server error', { status: 500 })),
    );

    const { result } = renderHook(() => useCompanies('/companies.csv'));

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.companies).toHaveLength(0);
    expect(result.current.error).toContain('HTTP 500');
  });

  it('handles a valid but empty dataset cleanly', async () => {
    const headerOnly = 'company_number,name,old_name,state,incorporated,status,paid_up_capital_inr';
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(headerOnly, { status: 200 })));

    const { result } = renderHook(() => useCompanies('/companies.csv'));

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.error).toBeNull();
    expect(result.current.companies).toHaveLength(0);
    expect(result.current.metadata?.totalRecords).toBe(0);
  });
});
