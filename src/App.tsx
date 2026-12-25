import {
  Building2,
  CheckCircle2,
  Database,
  Download,
  Filter,
  Hash,
  History,
  Search,
  Sparkles,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { AppLayout } from './components/layout/AppLayout';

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
  { stage: '02', title: 'Dataset integration & validation', status: 'Next' },
  { stage: '03', title: 'Smart company search engine', status: 'Planned' },
  { stage: '04', title: 'State & status filtering', status: 'Planned' },
  { stage: '05', title: 'Responsive results interface', status: 'Planned' },
  { stage: '06', title: 'CSV export preserving all fields', status: 'Planned' },
  { stage: '07', title: 'Testing & quality assurance', status: 'Planned' },
  { stage: '08', title: 'Deployment & submission prep', status: 'Planned' },
];

export function App() {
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
              A client-side search workspace designed for an Indian corporate dataset of 600
              fictional company records—supporting lookups across current names, former names,
              Corporate Identification Numbers (CIN), partial queries, and imperfect spelling.
            </p>
          </div>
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
              This stage establishes the application architecture, TypeScript domain types, design
              tokens, and preserved source dataset. Interactive search, filters, company result
              views, and CSV export are intentionally reserved for subsequent stages.
            </p>

            <dl className="mt-6 grid w-full grid-cols-1 gap-3 border-t border-border-subtle pt-6 text-left sm:grid-cols-3">
              <div className="rounded-lg bg-surface-muted px-4 py-3">
                <dt className="text-[0.6875rem] font-medium tracking-wide text-ink-muted uppercase">
                  Dataset Source
                </dt>
                <dd className="font-cin mt-1 text-xs font-medium text-navy-900">
                  public/companies.csv
                </dd>
              </div>
              <div className="rounded-lg bg-surface-muted px-4 py-3">
                <dt className="text-[0.6875rem] font-medium tracking-wide text-ink-muted uppercase">
                  Schema Status
                </dt>
                <dd className="mt-1 text-xs font-medium text-navy-900">7 columns typed</dd>
              </div>
              <div className="rounded-lg bg-surface-muted px-4 py-3">
                <dt className="text-[0.6875rem] font-medium tracking-wide text-ink-muted uppercase">
                  Current Stage
                </dt>
                <dd className="mt-1 text-xs font-medium text-emerald-700">Stage 1 Complete</dd>
              </div>
            </dl>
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
              <span className="text-xs text-ink-muted">Not yet implemented</span>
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
                    <span className="rounded-full border border-border-default bg-surface px-2.5 py-0.5 text-[0.6875rem] font-medium text-ink-muted">
                      {stage}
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
