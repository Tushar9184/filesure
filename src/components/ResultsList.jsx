import CompanyCard from './CompanyCard';

export default function ResultsList({
  results,
  totalCount,
  visibleLimit,
  onShowMore,
  query,
}) {
  const visibleResults = results.slice(0, visibleLimit);
  const remaining = results.length - visibleResults.length;

  return (
    <section aria-label="Search results" className="mt-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
        <p className="text-sm text-ink-secondary" aria-live="polite">
          Showing{' '}
          <span className="font-semibold text-ink tabular-nums">
            {results.length.toLocaleString('en-IN')}
          </span>{' '}
          of{' '}
          <span className="font-medium text-ink tabular-nums">
            {totalCount.toLocaleString('en-IN')}
          </span>{' '}
          {results.length === 1 ? 'company' : 'companies'}
          {query.trim() ? (
            <>
              {' '}
              for <span className="font-medium text-ink">&ldquo;{query.trim()}&rdquo;</span>
            </>
          ) : null}
        </p>

        {results.length > visibleResults.length && (
          <p className="text-xs text-ink-muted tabular-nums">
            Displaying top {visibleResults.length} (CSV export includes all{' '}
            {results.length})
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3">
        {visibleResults.map((entry, idx) => (
          <CompanyCard
            key={`${entry.item.company_number || 'row'}-${idx}`}
            entry={entry}
          />
        ))}
      </div>

      {remaining > 0 && (
        <div className="mt-5 text-center">
          <button
            type="button"
            onClick={onShowMore}
            className="px-5 py-2.5 rounded-xl border border-border-strong bg-surface hover:bg-surface-muted text-sm font-medium text-ink transition-colors cursor-pointer"
          >
            Show {Math.min(remaining, 30)} more ({remaining} remaining)
          </button>
        </div>
      )}
    </section>
  );
}
