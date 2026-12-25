export function Footer() {
  return (
    <footer className="border-t border-border-default bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p>
          <span className="font-medium text-ink-secondary">FileSure Company Search</span> —
          Client-side Indian corporate directory lookup.
        </p>
        <p>Powered by a fictional 600-record dataset for evaluation and development.</p>
      </div>
    </footer>
  );
}
