import { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, ChevronDown, Download } from 'lucide-react';
import type { Company } from '../../types/company';
import { downloadCompaniesCsv } from '../../lib/exportCsv';
import type { ExportScope } from '../../lib/exportCsv';

interface ExportMenuProps {
  readonly allCompanies: readonly Company[];
  readonly filteredCompanies: readonly Company[];
  readonly searchResultCompanies: readonly Company[];
  readonly columns?: readonly string[];
  readonly hasActiveFilters: boolean;
  readonly hasQuery: boolean;
}

type ExportFeedback =
  | { readonly type: 'success'; readonly message: string }
  | { readonly type: 'error'; readonly message: string }
  | null;

export function ExportMenu({
  allCompanies,
  filteredCompanies,
  searchResultCompanies,
  columns,
  hasActiveFilters,
  hasQuery,
}: ExportMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [feedback, setFeedback] = useState<ExportFeedback>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => {
      setFeedback(null);
    }, 4000);
    return () => {
      window.clearTimeout(timer);
    };
  }, [feedback]);

  const handleExport = (scope: ExportScope, target: readonly Company[]) => {
    if (target.length === 0) {
      setFeedback({ type: 'error', message: 'No records available to export for this option.' });
      return;
    }

    try {
      downloadCompaniesCsv(target, scope, columns);
      setIsOpen(false);
      setFeedback({
        type: 'success',
        message: `Exported ${target.length.toLocaleString('en-IN')} ${
          target.length === 1 ? 'company' : 'companies'
        } as CSV.`,
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unable to generate CSV export right now.';
      setFeedback({ type: 'error', message });
    }
  };

  return (
    <div ref={containerRef} className="relative flex flex-col items-end gap-1.5">
      <button
        type="button"
        onClick={() => {
          setIsOpen((prev) => !prev);
        }}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className="inline-flex h-9 items-center gap-2 rounded-lg border border-border-default bg-surface px-3.5 text-xs font-medium text-navy-900 shadow-surface transition-colors hover:border-border-strong hover:bg-surface-muted focus-visible:outline-emerald-600"
      >
        <Download className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
        <span>Export CSV</span>
        <ChevronDown className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
      </button>

      {isOpen && (
        <div
          role="menu"
          aria-label="CSV export options"
          className="absolute top-11 right-0 z-20 w-72 rounded-xl border border-border-default bg-surface p-1.5 shadow-elevated"
        >
          <button
            type="button"
            role="menuitem"
            disabled={allCompanies.length === 0}
            onClick={() => {
              handleExport('all', allCompanies);
            }}
            className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
          >
            <div>
              <p className="text-xs font-semibold text-navy-900">Export all companies</p>
              <p className="text-[0.6875rem] text-ink-muted">
                Full dataset, ignores search/filters
              </p>
            </div>
            <span className="font-cin shrink-0 rounded-full bg-surface-muted px-2 py-0.5 text-[0.6875rem] font-medium text-ink-secondary">
              {allCompanies.length}
            </span>
          </button>

          <button
            type="button"
            role="menuitem"
            disabled={filteredCompanies.length === 0}
            onClick={() => {
              handleExport('filtered', filteredCompanies);
            }}
            className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
          >
            <div>
              <p className="text-xs font-semibold text-navy-900">Export filtered companies</p>
              <p className="text-[0.6875rem] text-ink-muted">
                {hasActiveFilters ? 'Active state/status filters applied' : 'No active filters'}
              </p>
            </div>
            <span className="font-cin shrink-0 rounded-full bg-surface-muted px-2 py-0.5 text-[0.6875rem] font-medium text-ink-secondary">
              {filteredCompanies.length}
            </span>
          </button>

          <button
            type="button"
            role="menuitem"
            disabled={searchResultCompanies.length === 0}
            onClick={() => {
              handleExport('search', searchResultCompanies);
            }}
            className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
          >
            <div>
              <p className="text-xs font-semibold text-navy-900">Export current search results</p>
              <p className="text-[0.6875rem] text-ink-muted">
                {hasQuery ? 'Query, ranking & filters applied' : 'Enter a search query first'}
              </p>
            </div>
            <span className="font-cin shrink-0 rounded-full bg-surface-muted px-2 py-0.5 text-[0.6875rem] font-medium text-ink-secondary">
              {searchResultCompanies.length}
            </span>
          </button>
        </div>
      )}

      {feedback !== null && (
        <p
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={
            feedback.type === 'success'
              ? 'inline-flex items-center gap-1.5 text-[0.6875rem] font-medium text-emerald-700'
              : 'inline-flex items-center gap-1.5 text-[0.6875rem] font-medium text-red-700'
          }
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{feedback.message}</span>
        </p>
      )}
    </div>
  );
}
