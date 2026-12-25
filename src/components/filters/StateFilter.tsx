interface StateFilterProps {
  readonly states: readonly string[];
  readonly selectedState: string | null;
  readonly onChange: (state: string | null) => void;
  readonly disabled?: boolean;
}

export function StateFilter({
  states,
  selectedState,
  onChange,
  disabled = false,
}: StateFilterProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor="filter-state-select" className="block text-xs font-medium text-ink-secondary">
        State
      </label>
      <select
        id="filter-state-select"
        value={selectedState ?? ''}
        disabled={disabled || states.length === 0}
        onChange={(event) => {
          const val = event.target.value;
          onChange(val.length === 0 ? null : val);
        }}
        className="h-10 w-full rounded-lg border border-border-default bg-surface px-3 text-sm text-navy-900 transition-colors hover:border-border-strong focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-ink-muted"
      >
        <option value="">All states</option>
        {states.map((state) => (
          <option key={state} value={state}>
            {state}
          </option>
        ))}
      </select>
    </div>
  );
}
