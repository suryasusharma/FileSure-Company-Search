import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ActiveFilterChips } from '../src/components/filters/ActiveFilterChips';
import { FilterPanel } from '../src/components/filters/FilterPanel';

const OPTIONS = {
  states: ['Karnataka', 'Maharashtra'],
  statuses: ['Active', 'Strike Off'],
};

describe('Filter UI components', () => {
  it('renders dynamic state and status options and forwards selections', () => {
    const onStateChange = vi.fn();
    const onStatusChange = vi.fn();
    const onClearAll = vi.fn();

    render(
      <FilterPanel
        options={OPTIONS}
        filters={{ state: null, status: null }}
        activeFilterCount={0}
        onStateChange={onStateChange}
        onStatusChange={onStatusChange}
        onClearAll={onClearAll}
      />,
    );

    const stateSelect = screen.getByLabelText('State');
    const statusSelect = screen.getByLabelText('Company status');

    fireEvent.change(stateSelect, { target: { value: 'Maharashtra' } });
    fireEvent.change(statusSelect, { target: { value: 'Active' } });

    expect(onStateChange).toHaveBeenCalledWith('Maharashtra');
    expect(onStatusChange).toHaveBeenCalledWith('Active');
  });

  it('shows removable active filter chips and clears them independently or all at once', () => {
    const onRemoveState = vi.fn();
    const onRemoveStatus = vi.fn();
    const onClearAll = vi.fn();

    render(
      <ActiveFilterChips
        filters={{ state: 'Maharashtra', status: 'Active' }}
        onRemoveState={onRemoveState}
        onRemoveStatus={onRemoveStatus}
        onClearAll={onClearAll}
      />,
    );

    expect(screen.getByText('State: Maharashtra')).toBeTruthy();
    expect(screen.getByText('Status: Active')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Remove state filter Maharashtra' }));
    expect(onRemoveState).toHaveBeenCalledTimes(1);
    expect(onRemoveStatus).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Clear all filters' }));
    expect(onClearAll).toHaveBeenCalledTimes(1);
  });
});
