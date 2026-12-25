import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CompanyResultCard } from '../src/components/company/CompanyResultCard';
import { SearchResults } from '../src/components/search/SearchResults';
import type { CompanySearchResult } from '../src/lib/search/searchTypes';

const SAMPLE_RESULT: CompanySearchResult = {
  company: {
    company_number: 'U91543WB1991PTC100411',
    name: 'Quillon Agro India Private Limited',
    old_name: 'Everline Foods Pvt Ltd',
    state: 'West Bengal',
    incorporated: '1991-10-04',
    status: 'Active',
    paid_up_capital_inr: 47400000,
    raw: {
      company_number: 'U91543WB1991PTC100411',
      name: 'Quillon Agro India Private Limited',
      old_name: 'Everline Foods Pvt Ltd',
      state: 'West Bengal',
      incorporated: '1991-10-04',
      status: 'Active',
      paid_up_capital_inr: '47400000',
    },
  },
  matchType: 'exact-former-name',
  matchedField: 'old_name',
  matchedValue: 'Everline Foods Pvt Ltd',
  relevanceScore: 900,
  explanation: 'Matched exact former company name.',
};

describe('CompanyResultCard', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('renders company metadata, INR capital, status badge, match badge, and former name', () => {
    render(<CompanyResultCard result={SAMPLE_RESULT} />);

    expect(screen.getByText('Quillon Agro India Private Limited')).toBeTruthy();
    expect(screen.getByText('Formerly: Everline Foods Pvt Ltd')).toBeTruthy();
    expect(screen.getByText('U91543WB1991PTC100411')).toBeTruthy();
    expect(screen.getByText('West Bengal')).toBeTruthy();
    expect(screen.getByText('1991-10-04')).toBeTruthy();
    expect(screen.getByText('Active')).toBeTruthy();
    expect(screen.getByText('Exact former-name match')).toBeTruthy();
    expect(screen.getByText('Matched exact former company name.')).toBeTruthy();
    expect(screen.getByText('₹4,74,00,000')).toBeTruthy();
  });

  it('omits former name cleanly when optional old_name is null', () => {
    const withoutOldName: CompanySearchResult = {
      ...SAMPLE_RESULT,
      company: { ...SAMPLE_RESULT.company, old_name: null },
      matchType: 'exact-current-name',
      matchedField: 'name',
      matchedValue: SAMPLE_RESULT.company.name,
      explanation: 'Matched exact current registered name.',
    };

    render(<CompanyResultCard result={withoutOldName} />);
    expect(screen.queryByText(/Formerly:/)).toBeNull();
  });

  it('copies CIN to clipboard and shows confirmation on success', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });

    render(<CompanyResultCard result={SAMPLE_RESULT} />);

    fireEvent.click(screen.getByRole('button', { name: /Copy CIN U91543WB1991PTC100411/ }));

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith('U91543WB1991PTC100411');
      expect(screen.getByText('Copied')).toBeTruthy();
    });
  });

  it('handles clipboard failures gracefully without showing Copied', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('Permission denied'));
    Object.assign(navigator, { clipboard: { writeText } });

    render(<CompanyResultCard result={SAMPLE_RESULT} />);

    fireEvent.click(screen.getByRole('button', { name: /Copy CIN U91543WB1991PTC100411/ }));

    await waitFor(() => {
      expect(screen.getByText('Failed')).toBeTruthy();
      expect(screen.queryByText('Copied')).toBeNull();
    });
  });
});

describe('SearchResults empty states', () => {
  it('shows Clear filters and Clear search when filters eliminate all search hits', () => {
    const onClearFilters = vi.fn();
    const onClearSearch = vi.fn();

    render(
      <SearchResults
        results={[]}
        totalUnfilteredCount={5}
        hasActiveFilters={true}
        hasQuery={true}
        isSearching={false}
        query="Bluepeak"
        onClearFilters={onClearFilters}
        onClearSearch={onClearSearch}
      />,
    );

    expect(screen.getByText('No companies match the selected filters.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(onClearFilters).toHaveBeenCalledTimes(1);
    expect(onClearSearch).toHaveBeenCalledTimes(1);
  });
});
