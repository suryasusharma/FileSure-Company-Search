interface BrandMarkProps {
  className?: string;
}

function BrandMark({ className = 'h-8 w-8' }: BrandMarkProps) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="7" fill="#101E32" />
      <path d="M9.5 9.5H22.5V12.75H12.9V15.1H20.2V18.25H12.9V22.5H9.5V9.5Z" fill="#FFFFFF" />
      <rect x="18.7" y="19.1" width="3.8" height="3.4" rx="0.8" fill="#16845B" />
    </svg>
  );
}

export function Navbar() {
  return (
    <header className="sticky top-0 z-10 border-b border-border-default bg-surface/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a
          href="/"
          className="inline-flex items-center gap-3 rounded-md text-navy-900 no-underline focus-visible:outline-emerald-600"
          aria-label="FileSure Company Search home"
        >
          <BrandMark className="h-8 w-8 shrink-0" />
          <div className="flex flex-col leading-none">
            <span className="text-[1.0625rem] font-semibold tracking-tight text-navy-900">
              File<span className="text-emerald-600">Sure</span>
            </span>
            <span className="mt-1 text-[0.6875rem] font-medium tracking-[0.06em] text-ink-muted uppercase">
              Company Search
            </span>
          </div>
        </a>

        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-border-default bg-surface-muted px-3 py-1 text-xs font-medium text-ink-secondary">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" aria-hidden="true" />
            <span className="hidden sm:inline">Stage 4:</span> Filters &amp; Search
          </span>
        </div>
      </div>
    </header>
  );
}
