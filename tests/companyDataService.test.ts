import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildCompanyDatasetFromCsv,
  clearCompanyDatasetCache,
  loadCompanyDataset,
} from '../src/data/companyDataService';

describe('companyDataService (actual public/companies.csv integration)', () => {
  afterEach(() => {
    clearCompanyDatasetCache();
    vi.restoreAllMocks();
  });

  it('parses and validates the real 600-record dataset accurately', () => {
    const csvPath = path.resolve(process.cwd(), 'public/companies.csv');
    const csvText = fs.readFileSync(csvPath, 'utf8');

    const dataset = buildCompanyDatasetFromCsv(csvText, '/companies.csv');

    expect(dataset.metadata.totalRecords).toBe(600);
    expect(dataset.metadata.validRecords).toBe(600);
    expect(dataset.metadata.invalidRecords).toBe(0);
    expect(dataset.metadata.distinctStates).toBe(10);
    expect(dataset.metadata.distinctStatuses).toBe(4);
    expect(dataset.metadata.recordsWithOldName).toBe(90);
    expect(dataset.validation.duplicates.companyNumbers).toHaveLength(0);
    expect(dataset.validation.duplicates.companyNames).toHaveLength(132);
    expect(dataset.validation.countsBySeverity.error).toBe(0);

    // Spot-check original record preservation
    const first = dataset.companies[0];
    expect(first?.company_number).toBe('U63241UP2023PTC100000');
    expect(first?.name).toBe('Chandika Textiles Private Limited');
    expect(first?.old_name).toBeNull();
    expect(first?.state).toBe('Uttar Pradesh');
    expect(first?.incorporated).toBe('2023-07-22');
    expect(first?.status).toBe('Strike Off');
    expect(first?.paid_up_capital_inr).toBe(14200000);
    expect(first?.raw.paid_up_capital_inr).toBe('14200000');
  });

  it('caches the fetched dataset promise across repeated calls', async () => {
    const csvText =
      'company_number,name,old_name,state,incorporated,status,paid_up_capital_inr\nU63241UP2023PTC100000,Chandika Textiles Private Limited,,Uttar Pradesh,2023-07-22,Strike Off,14200000';
    const fetchMock = vi.fn().mockResolvedValue(new Response(csvText, { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);

    const [first, second] = await Promise.all([
      loadCompanyDataset('/companies.csv'),
      loadCompanyDataset('/companies.csv'),
    ]);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(first).toBe(second);
  });

  it('throws a descriptive error when fetch fails with non-OK status', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('Not found', { status: 404 }));
    vi.stubGlobal('fetch', fetchMock);

    await expect(loadCompanyDataset('/missing.csv')).rejects.toThrow('HTTP 404');
  });
});
