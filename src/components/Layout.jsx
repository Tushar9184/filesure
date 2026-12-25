export default function Layout({ totalCompanies = 0, onResetHome, children }) {
  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink font-sans">
      <header className="sticky top-0 z-20 bg-surface/95 backdrop-blur-xs border-b border-border">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onResetHome}
            className="flex items-center gap-3 min-w-0 text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 rounded-lg"
          >
            <div
              className="w-9 h-9 rounded-lg bg-forest-700 group-hover:bg-forest-800 transition-colors text-white flex items-center justify-center font-semibold text-sm tracking-tight shrink-0"
              aria-hidden="true"
            >
              FS
            </div>
            <div className="min-w-0">
              <span className="block font-semibold text-base tracking-tight text-ink leading-tight">
                FileSure
              </span>
              <span className="block text-xs text-ink-muted truncate">
                Corporate Intelligence
              </span>
            </div>
          </button>

          <nav aria-label="Primary navigation" className="flex items-center gap-2 sm:gap-4">
            <a
              href="#company-search"
              onClick={(e) => {
                e.preventDefault();
                onResetHome?.();
              }}
              className="text-sm font-medium text-forest-700 bg-forest-50 border border-forest-200 px-3 py-1.5 rounded-lg"
              aria-current="page"
            >
              Company Search
            </a>
            {totalCompanies > 0 && (
              <span className="hidden sm:inline-flex items-center text-xs font-mono text-ink-muted bg-surface-muted border border-border px-2.5 py-1.5 rounded-lg">
                {totalCompanies.toLocaleString('en-IN')} Entities
              </span>
            )}
          </nav>
        </div>
      </header>

      <main
        id="company-search"
        className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8"
      >
        {children}
      </main>

      <footer className="border-t border-border bg-surface">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ink-muted">
          <span>FileSure — Company Registry Search</span>
          <span>
            Demo dataset — Contains 600 fictional company records. Not official MCA
            data.
          </span>
        </div>
      </footer>
    </div>
  );
}
