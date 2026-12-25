export default function EmptyState({
  variant,
  query,
  onSelectExample,
  onBrowseAll,
  onClearQuery,
  onClearFilters,
  onResetAll,
  errorDetails,
}) {
  if (variant === 'error') {
    return (
      <div
        role="alert"
        className="mt-6 bg-red-50 border border-red-200 rounded-xl p-6 sm:p-8 text-center"
      >
        <h2 className="text-base font-semibold text-red-900">
          Unable to load company dataset
        </h2>
        <p className="mt-1.5 text-sm text-red-800 max-w-lg mx-auto">
          {errorDetails ||
            'An unexpected error occurred while reading or validating the corporate registry CSV.'}
        </p>
      </div>
    );
  }

  if (variant === 'invalid-query') {
    return (
      <div className="mt-6 bg-surface border border-border rounded-xl p-6 sm:p-8 text-center shadow-card">
        <h2 className="text-base font-semibold text-ink">
          Refine your search input
        </h2>
        <p className="mt-1.5 text-sm text-ink-secondary max-w-lg mx-auto">
          Enter up to 160 alphanumeric characters—such as a company name, former
          name, or 21-character CIN—to search the registry.
        </p>
        <div className="mt-4">
          <button
            type="button"
            onClick={onClearQuery}
            className="px-4 py-2 rounded-lg bg-forest-700 hover:bg-forest-800 text-white text-sm font-medium transition-colors cursor-pointer"
          >
            Clear search input
          </button>
        </div>
      </div>
    );
  }

  if (variant === 'no-filtered-results') {
    return (
      <div className="mt-6 bg-surface border border-border rounded-xl p-6 sm:p-8 text-center shadow-card">
        <h2 className="text-base font-semibold text-ink">
          No companies match these filters
        </h2>
        <p className="mt-1.5 text-sm text-ink-secondary max-w-lg mx-auto">
          {query
            ? `No records matched "${query}" within the selected state or status filters.`
            : 'No records matched the selected state and status combination.'}
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={onClearFilters}
            className="px-4 py-2 rounded-lg bg-forest-700 hover:bg-forest-800 text-white text-sm font-medium transition-colors cursor-pointer"
          >
            Reset state &amp; status filters
          </button>
          {query && (
            <button
              type="button"
              onClick={onResetAll}
              className="px-4 py-2 rounded-lg border border-border-strong bg-surface hover:bg-surface-muted text-ink text-sm font-medium transition-colors cursor-pointer"
            >
              Clear everything
            </button>
          )}
        </div>
      </div>
    );
  }

  if (variant === 'no-llpin-records') {
    return (
      <div className="mt-6 bg-surface border border-border rounded-xl p-6 sm:p-8 text-center shadow-card">
        <h2 className="text-base font-semibold text-ink">
          No LLPIN records available in this dataset
        </h2>
        <p className="mt-1.5 text-sm text-ink-secondary max-w-lg mx-auto">
          This demo dataset contains 600 CIN-registered companies and 0 LLPIN
          records. Try searching by a company name, previous name, or 21-character
          CIN.
        </p>
        <div className="mt-4">
          <button
            type="button"
            onClick={onClearQuery}
            className="px-4 py-2 rounded-lg bg-forest-700 hover:bg-forest-800 text-white text-sm font-medium transition-colors cursor-pointer"
          >
            Clear search
          </button>
        </div>
      </div>
    );
  }

  if (variant === 'cin-keyword') {
    return (
      <div className="mt-6 bg-surface border border-border rounded-xl p-6 sm:p-8 text-center shadow-card">
        <h2 className="text-base font-semibold text-ink">
          Enter a CIN number to search
        </h2>
        <p className="mt-1.5 text-sm text-ink-secondary max-w-lg mx-auto">
          &ldquo;CIN&rdquo; is the identifier type. Enter a full 21-character CIN
          (such as <span className="font-mono text-ink">U91543WB1991PTC100411</span>)
          or a partial registration number (such as{' '}
          <span className="font-mono text-ink">100411</span>).
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => onSelectExample?.('U91543WB1991PTC100411')}
            className="px-4 py-2 rounded-lg bg-forest-700 hover:bg-forest-800 text-white text-sm font-medium transition-colors cursor-pointer"
          >
            Try U91543WB1991PTC100411
          </button>
          <button
            type="button"
            onClick={onClearQuery}
            className="px-4 py-2 rounded-lg border border-border-strong bg-surface hover:bg-surface-muted text-ink text-sm font-medium transition-colors cursor-pointer"
          >
            Clear search
          </button>
        </div>
      </div>
    );
  }

  if (variant === 'no-search-results') {
    return (
      <div className="mt-6 bg-surface border border-border rounded-xl p-6 sm:p-8 text-center shadow-card">
        <h2 className="text-base font-semibold text-ink">
          No matching companies found
        </h2>
        <p className="mt-1.5 text-sm text-ink-secondary max-w-lg mx-auto">
          We couldn&apos;t find any registered name, previous name, or CIN matching{' '}
          <span className="font-medium text-ink">&ldquo;{query}&rdquo;</span>. Check
          the spelling or try searching by a partial name or 6-digit registration
          number.
        </p>
        <div className="mt-4">
          <button
            type="button"
            onClick={onClearQuery}
            className="px-4 py-2 rounded-lg bg-forest-700 hover:bg-forest-800 text-white text-sm font-medium transition-colors cursor-pointer"
          >
            Clear search
          </button>
        </div>
      </div>
    );
  }

  // Initial state
  return (
    <div className="mt-5 bg-surface border border-border rounded-xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-card">
      <div>
        <h2 className="text-base font-semibold text-ink">
          Ready to search 600 corporate records
        </h2>
        <p className="mt-1 text-sm text-ink-secondary">
          Enter a company name, previous name, or CIN above, filter by jurisdiction
          or status, or browse the full directory.
        </p>
      </div>
      <button
        type="button"
        onClick={onBrowseAll}
        className="px-4 py-2 rounded-lg bg-forest-700 hover:bg-forest-800 text-white text-sm font-medium transition-colors shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
      >
        Browse all 600 companies
      </button>
    </div>
  );
}
