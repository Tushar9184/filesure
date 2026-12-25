import { useEffect, useRef } from 'react';
import { MAX_QUERY_LENGTH } from '../utils/searchEngine';

const SAMPLE_QUERIES = [
  { label: 'Devgiri Chemicals Private Limited', hint: 'Name' },
  { label: 'Everline Foods Pvt Ltd', hint: 'Previous name' },
  { label: 'U91543WB1991PTC100411', hint: 'CIN' },
  { label: 'Chandka Textles', hint: 'Fuzzy' },
];

export default function SearchHero({
  query,
  onQueryChange,
  onSubmit,
  onClear,
  isQueryTooLong,
}) {
  const inputRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    onSubmit?.();
  };

  return (
    <section className="pb-2">
      <div className="max-w-3xl">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-forest-700">
            Corporate Registry Lookup
          </p>
          <span className="text-xs text-ink-muted bg-surface-muted border border-border px-2 py-0.5 rounded-md">
            Demo dataset — 600 fictional company records. Not official MCA data.
          </span>
        </div>
        <h1 className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
          Search Indian companies by name, prior name, or CIN
        </h1>
        <p className="mt-1.5 text-sm sm:text-base text-ink-secondary leading-relaxed">
          Search across 600 fictional corporate records with typo tolerance,
          historical name resolution, jurisdiction &amp; status filters, and CSV
          export.
        </p>
      </div>

      <form onSubmit={handleFormSubmit} className="mt-4 sm:mt-5" role="search">
        <label htmlFor="company-search-input" className="sr-only">
          Search by registered company name, previous name, or CIN / LLPIN
        </label>
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <svg
              className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z"
                clipRule="evenodd"
              />
            </svg>
            <input
              ref={inputRef}
              id="company-search-input"
              type="text"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Company name, former name, or CIN / LLPIN (e.g. U91543WB1991PTC100411)"
              autoComplete="off"
              spellCheck={false}
              aria-invalid={isQueryTooLong ? 'true' : 'false'}
              className={`w-full h-11 pl-10 pr-20 rounded-xl bg-surface border text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 transition-shadow shadow-card ${
                isQueryTooLong
                  ? 'border-red-400 focus:ring-red-200'
                  : 'border-border-strong focus:border-forest-600 focus:ring-forest-100'
              }`}
            />
            <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    onClear();
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear search query"
                  className="px-2 py-1 text-xs font-medium text-ink-muted hover:text-ink hover:bg-surface-muted rounded-md transition-colors cursor-pointer"
                >
                  Clear
                </button>
              ) : (
                <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[11px] font-mono text-ink-muted bg-surface-muted border border-border rounded">
                  /
                </kbd>
              )}
            </div>
          </div>

          <button
            type="submit"
            className="h-11 px-5 rounded-xl bg-forest-700 hover:bg-forest-800 active:bg-forest-900 text-white text-sm font-medium transition-colors shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 focus-visible:ring-offset-2 cursor-pointer"
          >
            Search
          </button>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-ink-muted">
          <span className="font-medium">Try:</span>
          {SAMPLE_QUERIES.map((sample) => (
            <button
              key={sample.label}
              type="button"
              onClick={() => onQueryChange(sample.label)}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-surface border border-border hover:border-forest-200 hover:bg-forest-50 text-ink-secondary hover:text-forest-800 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
            >
              <span className="font-mono text-[11px]">{sample.label}</span>
              <span className="text-[10px] text-ink-muted">({sample.hint})</span>
            </button>
          ))}
        </div>

        {isQueryTooLong && (
          <p className="mt-2 text-xs text-red-700" role="alert">
            Search query exceeds {MAX_QUERY_LENGTH} characters. Shorten your query for
            accurate results.
          </p>
        )}
      </form>
    </section>
  );
}
