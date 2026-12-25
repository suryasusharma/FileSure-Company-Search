import {
  AlertCircle,
  AlertTriangle,
  Building2,
  CheckCircle2,
  Database,
  Download,
  Filter,
  Hash,
  History,
  Info,
  RefreshCw,
  Search,
  Sparkles,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { AppLayout } from './components/layout/AppLayout';
import { useCompanies } from './hooks/useCompanies';

interface CapabilityItem {
  readonly title: string;
  readonly description: string;
  readonly stage: string;
  readonly icon: LucideIcon;
}

interface RoadmapStep {
  readonly stage: string;
  readonly title: string;
  readonly status: 'Complete' | 'Next' | 'Planned';
}

const PLANNED_CAPABILITIES: readonly CapabilityItem[] = [
  {
    title: 'Current & Former Names',
    description:
      'Match registered company names alongside historical names recorded prior to rebranding.',
    stage: 'Stage 3',
    icon: History,
  },
  {
    title: 'CIN Lookup',
    description:
      'Locate specific entities accurately by exact or partial Corporate Identification Number.',
    stage: 'Stage 3',
    icon: Hash,
  },
  {
    title: 'Typo-Tolerant Matching',
    description:
      'Surface the right records even for partial terms, abbreviations, or misspelled queries.',
    stage: 'Stage 3',
    icon: Sparkles,
  },
  {
    title: 'State & Status Filters',
    description:
      'Narrow search results cleanly across Indian states and corporate registration statuses.',
    stage: 'Stage 4',
    icon: Filter,
  },
  {
    title: 'Structured CSV Export',
    description:
      'Export matched company records while preserving every original field from the source CSV.',
    stage: 'Stage 6',
    icon: Download,
  },
  {
    title: 'Validated Dataset Layer',
    description:
      'Load, parse, and validate the 600-record dataset client-side with zero backend dependencies.',
    stage: 'Stage 2',
    icon: Database,
  },
];

const ROADMAP_STEPS: readonly RoadmapStep[] = [
  { stage: '01', title: 'Project foundation & design system', status: 'Complete' },
  { stage: '02', title: 'Dataset integration & validation', status: 'Complete' },
  { stage: '03', title: 'Smart company search engine', status: 'Next' },
  { stage: '04', title: 'State & status filtering', status: 'Planned' },
  { stage: '05', title: 'Responsive results interface', status: 'Planned' },
  { stage: '06', title: 'CSV export preserving all fields', status: 'Planned' },
  { stage: '07', title: 'Testing & quality assurance', status: 'Planned' },
  { stage: '08', title: 'Deployment & submission prep', status: 'Planned' },
];

export function App() {
  const { companies, metadata, validation, isLoading, error, reload } = useCompanies();

  const isEmpty = !isLoading && error === null && companies.length === 0;
  const hasWarnings = (metadata?.warningCount ?? 0) > 0;

  return (
    <AppLayout>
      <div className="space-y-8 sm:space-y-10">
        {/* Product Introduction */}
        <section className="rounded-xl border border-border-default bg-surface p-6 shadow-surface sm:p-8 lg:p-10">
          <div className="max-w-3xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-600/20 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
              <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
              Indian Corporate Registry Lookup
            </div>

            <h1 className="text-2xl font-semibold tracking-tight text-navy-900 sm:text-4xl">
              FileSure Company Search
            </h1>

            <p className="mt-3 text-base leading-relaxed text-ink-secondary sm:text-lg">
              Find the right company. Even when you don&apos;t know its exact name.
            </p>

            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-muted">
              A client-side search workspace designed for an Indian corporate dataset of fictional
              company records—supporting future lookups across current names, former names,
              Corporate Identification Numbers (CIN), partial queries, and imperfect spelling.
            </p>
          </div>
        </section>

        {/* Live Dataset Integration Summary */}
        <section
          aria-labelledby="dataset-status-heading"
          className="rounded-xl border border-border-default bg-surface p-6 shadow-surface sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2
                id="dataset-status-heading"
                className="text-base font-semibold tracking-tight text-navy-900"
              >
                Dataset status
              </h2>
              <p className="mt-0.5 text-xs text-ink-muted">
                Loaded from <span className="font-cin">/companies.csv</span> (fictional dataset)
              </p>
            </div>

            {isLoading && (
              <span className="inline-flex items-center gap-2 rounded-full border border-border-default bg-surface-muted px-3 py-1 text-xs font-medium text-ink-secondary">
                <RefreshCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                Loading dataset…
              </span>
            )}

            {!isLoading && error !== null && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-medium text-red-700">
                <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Load failed
              </span>
            )}

            {isEmpty && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
                <Info className="h-3.5 w-3.5" aria-hidden="true" />
                Empty dataset
              </span>
            )}

            {!isLoading && error === null && companies.length > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Dataset loaded &amp; validated
              </span>
            )}
          </div>

          {isLoading && (
            <div
              className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4"
              role="status"
              aria-label="Loading company dataset statistics"
            >
              {[1, 2, 3, 4].map((slot) => (
                <div
                  key={slot}
                  className="h-[4.75rem] animate-pulse rounded-lg border border-border-subtle bg-surface-muted"
                />
              ))}
            </div>
          )}

          {!isLoading && error !== null && (
            <div
              role="alert"
              className="mt-5 flex flex-col items-start justify-between gap-4 rounded-lg border border-red-200 bg-red-50/70 p-4 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
                <div>
                  <p className="text-sm font-medium text-red-900">Unable to load company dataset</p>
                  <p className="mt-1 text-xs text-red-700">{error}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={reload}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-red-300 bg-surface px-3 py-1.5 text-xs font-medium text-red-800 transition-colors hover:bg-red-50"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Retry
              </button>
            </div>
          )}

          {isEmpty && (
            <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50/70 p-4 text-sm text-amber-900">
              The dataset loaded successfully, but it contains zero company records. Verify{' '}
              <span className="font-cin text-xs">public/companies.csv</span> and retry.
            </div>
          )}

          {!isLoading && error === null && metadata !== null && companies.length > 0 && (
            <>
              <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-lg border border-border-subtle bg-surface-muted px-4 py-3">
                  <dt className="text-[0.6875rem] font-medium tracking-wide text-ink-muted uppercase">
                    Companies Loaded
                  </dt>
                  <dd className="mt-1 text-2xl font-semibold tracking-tight text-navy-900">
                    {metadata.totalRecords.toLocaleString('en-IN')}
                  </dd>
                </div>
                <div className="rounded-lg border border-border-subtle bg-surface-muted px-4 py-3">
                  <dt className="text-[0.6875rem] font-medium tracking-wide text-ink-muted uppercase">
                    States Represented
                  </dt>
                  <dd className="mt-1 text-2xl font-semibold tracking-tight text-navy-900">
                    {metadata.distinctStates}
                  </dd>
                </div>
                <div className="rounded-lg border border-border-subtle bg-surface-muted px-4 py-3">
                  <dt className="text-[0.6875rem] font-medium tracking-wide text-ink-muted uppercase">
                    Company Statuses
                  </dt>
                  <dd className="mt-1 text-2xl font-semibold tracking-tight text-navy-900">
                    {metadata.distinctStatuses}
                  </dd>
                </div>
                <div className="rounded-lg border border-border-subtle bg-surface-muted px-4 py-3">
                  <dt className="text-[0.6875rem] font-medium tracking-wide text-ink-muted uppercase">
                    With Former Names
                  </dt>
                  <dd className="mt-1 text-2xl font-semibold tracking-tight text-navy-900">
                    {metadata.recordsWithOldName}
                  </dd>
                </div>
              </dl>

              {hasWarnings && validation !== null && (
                <details className="mt-4 rounded-lg border border-amber-200 bg-amber-50/50">
                  <summary className="flex cursor-pointer items-center justify-between gap-2 px-4 py-2.5 text-xs font-medium text-amber-900 select-none">
                    <span className="inline-flex items-center gap-2">
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                      {metadata.warningCount} data-quality{' '}
                      {metadata.warningCount === 1 ? 'warning' : 'warnings'} detected (all valid
                      records preserved)
                    </span>
                    <span className="text-[0.6875rem] font-normal text-amber-800 underline">
                      View summary
                    </span>
                  </summary>
                  <div className="border-t border-amber-200/80 px-4 py-3 text-xs text-ink-secondary">
                    <ul className="space-y-1.5">
                      <li>
                        <span className="font-medium text-navy-900">Critical errors:</span>{' '}
                        {validation.countsBySeverity.error}
                      </li>
                      <li>
                        <span className="font-medium text-navy-900">Duplicate current names:</span>{' '}
                        {validation.duplicates.companyNames.length} distinct names shared across
                        multiple CINs (retained intentionally)
                      </li>
                      <li>
                        <span className="font-medium text-navy-900">
                          Duplicate company numbers:
                        </span>{' '}
                        {validation.duplicates.companyNumbers.length}
                      </li>
                      <li>
                        <span className="font-medium text-navy-900">
                          Informational observations:
                        </span>{' '}
                        {validation.countsBySeverity.info} (including{' '}
                        {validation.duplicates.oldNameMatchesOtherCurrentNameCount} former names
                        matching another company&apos;s current name)
                      </li>
                    </ul>
                  </div>
                </details>
              )}
            </>
          )}
        </section>

        {/* Clearly Marked Search Experience Placeholder */}
        <section
          aria-labelledby="search-placeholder-heading"
          className="rounded-xl border border-dashed border-border-strong bg-surface p-6 sm:p-10"
        >
          <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-border-default bg-surface-muted text-navy-900">
              <Search className="h-5 w-5" aria-hidden="true" />
            </div>

            <span className="text-[0.6875rem] font-semibold tracking-[0.08em] text-emerald-700 uppercase">
              Upcoming Workspace
            </span>

            <h2
              id="search-placeholder-heading"
              className="mt-2 text-lg font-semibold tracking-tight text-navy-900 sm:text-xl"
            >
              Company search interface will be built here
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-secondary">
              The dataset is now loaded, parsed, and validated client-side. Interactive fuzzy
              search, CIN and former-name matching, filters, and CSV export will be implemented in
              Stages 3–6.
            </p>
          </div>
        </section>

        {/* Planned Capabilities & Delivery Roadmap */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section
            aria-labelledby="planned-capabilities-heading"
            className="rounded-xl border border-border-default bg-surface p-6 shadow-surface lg:col-span-7"
          >
            <div className="mb-5 flex items-baseline justify-between gap-4">
              <h2
                id="planned-capabilities-heading"
                className="text-base font-semibold tracking-tight text-navy-900"
              >
                Planned product capabilities
              </h2>
              <span className="text-xs text-ink-muted">Stages 2–6</span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {PLANNED_CAPABILITIES.map(({ title, description, stage, icon: Icon }) => (
                <article
                  key={title}
                  className="rounded-lg border border-border-subtle bg-surface-muted/70 p-4"
                >
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-md border border-border-default bg-surface text-navy-900">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <span
                      className={
                        stage === 'Stage 2'
                          ? 'rounded-full bg-emerald-50 px-2.5 py-0.5 text-[0.6875rem] font-medium text-emerald-700'
                          : 'rounded-full border border-border-default bg-surface px-2.5 py-0.5 text-[0.6875rem] font-medium text-ink-muted'
                      }
                    >
                      {stage === 'Stage 2' ? 'Done' : stage}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-navy-900">{title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{description}</p>
                </article>
              ))}
            </div>
          </section>

          <section
            aria-labelledby="roadmap-heading"
            className="rounded-xl border border-border-default bg-surface p-6 shadow-surface lg:col-span-5"
          >
            <div className="mb-5 flex items-baseline justify-between gap-4">
              <h2
                id="roadmap-heading"
                className="text-base font-semibold tracking-tight text-navy-900"
              >
                Delivery roadmap
              </h2>
              <span className="text-xs text-ink-muted">8 stages</span>
            </div>

            <ol className="divide-y divide-border-subtle">
              {ROADMAP_STEPS.map(({ stage, title, status }) => (
                <li
                  key={stage}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="font-cin text-xs font-medium text-ink-muted">{stage}</span>
                    <span
                      className={
                        status === 'Complete'
                          ? 'truncate text-sm font-medium text-navy-900'
                          : 'truncate text-sm text-ink-secondary'
                      }
                    >
                      {title}
                    </span>
                  </div>

                  {status === 'Complete' ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[0.6875rem] font-medium text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      Done
                    </span>
                  ) : status === 'Next' ? (
                    <span className="inline-flex shrink-0 items-center rounded-full border border-navy-900/15 bg-navy-900/5 px-2.5 py-0.5 text-[0.6875rem] font-medium text-navy-900">
                      Next
                    </span>
                  ) : (
                    <span className="inline-flex shrink-0 items-center rounded-full bg-surface-muted px-2.5 py-0.5 text-[0.6875rem] font-medium text-ink-muted">
                      Planned
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </AppLayout>
  );
}

export default App;
