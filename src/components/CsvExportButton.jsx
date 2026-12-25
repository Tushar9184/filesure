import { useState } from 'react';
import { downloadCompaniesCsv, getExportSummary } from '../utils/csvExport';

export default function CsvExportButton({ results, totalCount, filters, query }) {
  const [downloadedCount, setDownloadedCount] = useState(null);
  const { exportCount, isFiltered } = getExportSummary(
    results,
    totalCount,
    filters,
    query
  );

  const handleExport = () => {
    if (exportCount === 0) return;
    const { count } = downloadCompaniesCsv(results, { query, filters });
    setDownloadedCount(count);
    window.setTimeout(() => setDownloadedCount(null), 2500);
  };

  return (
    <button
      type="button"
      onClick={handleExport}
      disabled={exportCount === 0}
      aria-label={`Export ${exportCount} ${exportCount === 1 ? 'company' : 'companies'} to CSV`}
      className="w-full lg:w-auto justify-center h-10 px-4 rounded-lg border border-forest-700 bg-surface hover:bg-forest-50 disabled:opacity-45 disabled:hover:bg-surface text-forest-800 text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
      title={
        isFiltered
          ? `Export ${exportCount} filtered records to CSV`
          : `Export all ${exportCount} records to CSV`
      }
    >
      <svg
        className="w-4 h-4 shrink-0"
        viewBox="0 0 20 20"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M10.75 2.75a.75.75 0 00-1.5 0v8.614L6.295 8.235a.75.75 0 10-1.09 1.03l4.25 4.5a.75.75 0 001.09 0l4.25-4.5a.75.75 0 00-1.09-1.03l-2.955 3.129V2.75z" />
        <path d="M3.5 12.75a.75.75 0 00-1.5 0v2.5A2.75 2.75 0 004.75 18h10.5A2.75 2.75 0 0018 15.25v-2.5a.75.75 0 00-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5z" />
      </svg>
      <span>
        {downloadedCount !== null
          ? `Exported ${downloadedCount}`
          : `Export CSV (${exportCount.toLocaleString('en-IN')})`}
      </span>
    </button>
  );
}
