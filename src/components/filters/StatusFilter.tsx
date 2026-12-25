interface StatusFilterProps {
  readonly statuses: readonly string[];
  readonly selectedStatus: string | null;
  readonly onChange: (status: string | null) => void;
  readonly disabled?: boolean;
}

export function StatusFilter({
  statuses,
  selectedStatus,
  onChange,
  disabled = false,
}: StatusFilterProps) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor="filter-status-select"
        className="block text-xs font-medium text-ink-secondary"
      >
        Company status
      </label>
      <select
        id="filter-status-select"
        value={selectedStatus ?? ''}
        disabled={disabled || statuses.length === 0}
        onChange={(event) => {
          const val = event.target.value;
          onChange(val.length === 0 ? null : val);
        }}
        className="h-10 w-full rounded-lg border border-border-default bg-surface px-3 text-sm text-navy-900 transition-colors hover:border-border-strong focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-ink-muted"
      >
        <option value="">All statuses</option>
        {statuses.map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>
    </div>
  );
}
