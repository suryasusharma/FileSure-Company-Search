import { History, HelpCircle } from 'lucide-react';
import type { CompanySearchResult } from '../../lib/search/searchTypes';
import { SearchMatchBadge } from '../search/SearchMatchBadge';
import { CompanyStatusBadge } from './CompanyStatusBadge';
import { CopyCinButton } from './CopyCinButton';

interface CompanyResultCardProps {
  readonly result: CompanySearchResult;
}

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

function formatPaidUpCapital(value: number, raw: string): string {
  if (!raw.trim()) {
    return 'Not reported';
  }
  if (Number.isFinite(value) && Number.isSafeInteger(value)) {
    return inrFormatter.format(value);
  }
  return `₹${raw}`;
}

const MATCHED_FIELD_LABELS: Readonly<Record<CompanySearchResult['matchedField'], string>> = {
  company_number: 'Company Identification Number (CIN)',
  name: 'Current Registered Name',
  old_name: 'Former Company Name',
};

export function CompanyResultCard({ result }: CompanyResultCardProps) {
  const { company, matchType, matchedField, matchedValue, explanation } = result;
  const isFormerMatch =
    matchType === 'exact-former-name' ||
    matchType === 'former-name-prefix' ||
    matchType === 'former-name-partial' ||
    matchType === 'former-name-fuzzy';

  return (
    <article className="rounded-xl border border-border-default bg-surface p-5 shadow-surface transition-colors hover:border-border-strong sm:p-6">
      {/* Header: Name + Status & Match Indicator */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-1.5">
          <h3 className="break-words text-base font-semibold tracking-tight text-navy-900 sm:text-[1.0625rem]">
            {company.name}
          </h3>

          {company.old_name && (
            <p
              className={
                isFormerMatch
                  ? 'inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs text-amber-900'
                  : 'inline-flex max-w-full flex-wrap items-center gap-1.5 text-xs text-ink-muted'
              }
            >
              <History className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="break-words">Formerly: {company.old_name}</span>
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          <CompanyStatusBadge status={company.status} />
          <SearchMatchBadge matchType={matchType} />
        </div>
      </div>

      {/* Metadata Grid */}
      <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-3 border-t border-border-subtle pt-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
        <div className="min-w-0">
          <dt className="text-[0.6875rem] font-medium tracking-wide text-ink-muted uppercase">
            CIN
          </dt>
          <dd className="mt-0.5 flex flex-wrap items-center gap-1">
            <span className="font-cin break-all font-medium text-navy-900">
              {company.company_number}
            </span>
            <CopyCinButton cin={company.company_number} />
          </dd>
        </div>

        <div>
          <dt className="text-[0.6875rem] font-medium tracking-wide text-ink-muted uppercase">
            State
          </dt>
          <dd className="mt-1 text-ink-primary">{company.state}</dd>
        </div>

        <div>
          <dt className="text-[0.6875rem] font-medium tracking-wide text-ink-muted uppercase">
            Incorporated
          </dt>
          <dd className="font-cin mt-1 text-ink-primary">{company.incorporated}</dd>
        </div>

        <div>
          <dt className="text-[0.6875rem] font-medium tracking-wide text-ink-muted uppercase">
            Paid-up Capital
          </dt>
          <dd className="font-cin mt-1 text-ink-primary">
            {formatPaidUpCapital(company.paid_up_capital_inr, company.raw.paid_up_capital_inr)}
          </dd>
        </div>
      </dl>

      {/* Match Explanation & Expandable Detail */}
      <div className="mt-3.5 flex flex-col gap-2 border-t border-border-subtle pt-3 text-xs sm:flex-row sm:items-start sm:justify-between">
        <p className="text-ink-secondary">{explanation}</p>

        <details className="shrink-0 text-ink-muted">
          <summary className="inline-flex cursor-pointer items-center gap-1 rounded text-[0.6875rem] font-medium text-ink-muted transition-colors select-none hover:text-navy-900 focus-visible:outline-emerald-600">
            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
            Why this result?
          </summary>
          <div className="mt-2 rounded-lg border border-border-subtle bg-surface-muted p-3 text-[0.6875rem] leading-relaxed text-ink-secondary sm:max-w-xs">
            <p>
              <span className="font-medium text-navy-900">Matched field:</span>{' '}
              {MATCHED_FIELD_LABELS[matchedField]}
            </p>
            <p className="mt-1 break-words">
              <span className="font-medium text-navy-900">Matched value:</span> {matchedValue}
            </p>
          </div>
        </details>
      </div>
    </article>
  );
}
