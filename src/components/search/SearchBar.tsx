import { Search, X } from 'lucide-react';

interface SearchBarProps {
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly disabled?: boolean;
  readonly isSearching?: boolean;
}

export function SearchBar({
  value,
  onChange,
  disabled = false,
  isSearching = false,
}: SearchBarProps) {
  return (
    <div className="w-full">
      <label htmlFor="company-search-input" className="sr-only">
        Search by company name, former name, or CIN
      </label>

      <div className="relative flex items-center">
        <Search
          className="pointer-events-none absolute left-4 h-5 w-5 text-ink-muted"
          aria-hidden="true"
        />

        <input
          id="company-search-input"
          type="search"
          value={value}
          disabled={disabled}
          onChange={(event) => {
            onChange(event.target.value);
          }}
          placeholder="Search by company name, former name or CIN..."
          autoComplete="off"
          spellCheck={false}
          className="h-13 w-full rounded-xl border border-border-default bg-surface pr-12 pl-12 text-sm text-navy-900 shadow-surface transition-colors placeholder:text-ink-muted hover:border-border-strong focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-ink-muted sm:text-[0.9375rem]"
        />

        {value.length > 0 && (
          <button
            type="button"
            onClick={() => {
              onChange('');
            }}
            aria-label="Clear search query"
            className="absolute right-3 inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-surface-muted hover:text-navy-900 focus-visible:outline-emerald-600"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
        <p>Find companies even when you don&apos;t know their exact name.</p>
        {isSearching && <span className="text-emerald-700">Searching…</span>}
      </div>
    </div>
  );
}
