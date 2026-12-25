import Papa from 'papaparse';

export const CSV_EXPORT_HEADERS = [
  'Company Number (CIN)',
  'Company Name',
  'Previous Name',
  'State',
  'Incorporated Date',
  'Status',
  'Paid-up Capital (INR)',
];

const FORMULA_PREFIX_RE = /^[=+\-@\t\r]/;

/**
 * Neutralize spreadsheet formula injection on string cells without altering
 * normal corporate text or numeric values.
 */
function sanitizeCsvCell(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'number') return value;
  const str = String(value);
  return FORMULA_PREFIX_RE.test(str) ? `'${str}` : str;
}

/**
 * Extract original company fields from either a normalized record (with `raw`)
 * or a search result wrapper (`{ item }`).
 */
function extractSourceRecord(entry) {
  const record = entry?.item ?? entry ?? {};
  return record.raw ?? record;
}

/**
 * Serialize company records into RFC 4180 CSV with meaningful headers,
 * preserving original values and escaping commas, quotes, and newlines.
 */
export function generateCompaniesCsv(entries) {
  const list = Array.isArray(entries) ? entries : [];

  const rows = list.map((entry) => {
    const src = extractSourceRecord(entry);
    return [
      sanitizeCsvCell(src.company_number),
      sanitizeCsvCell(src.name),
      sanitizeCsvCell(src.old_name),
      sanitizeCsvCell(src.state),
      sanitizeCsvCell(src.incorporated),
      sanitizeCsvCell(src.status),
      sanitizeCsvCell(src.paid_up_capital_inr),
    ];
  });

  return Papa.unparse(
    {
      fields: CSV_EXPORT_HEADERS,
      data: rows,
    },
    {
      quotes: false,
      quoteChar: '"',
      escapeChar: '"',
      newline: '\r\n',
    }
  );
}

function slugifySegment(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24);
}

/**
 * Build a descriptive, filesystem-safe CSV filename reflecting active filters.
 */
export function buildCsvFilename({
  query = '',
  filters = {},
  count = 0,
  date = new Date(),
} = {}) {
  const parts = ['filesure-companies'];

  const stateSlug =
    filters?.state && filters.state !== 'ALL' ? slugifySegment(filters.state) : '';
  const statusSlug =
    filters?.status && filters.status !== 'ALL' ? slugifySegment(filters.status) : '';
  const querySlug = query && query.trim() ? slugifySegment(query) : '';

  if (!stateSlug && !statusSlug && !querySlug) {
    parts.push('all');
  } else {
    if (stateSlug) parts.push(stateSlug);
    if (statusSlug) parts.push(statusSlug);
    if (querySlug) parts.push(`q-${querySlug}`);
  }

  parts.push(String(count));

  const isoDate =
    date instanceof Date && !Number.isNaN(date.getTime())
      ? date.toISOString().slice(0, 10)
      : 'export';
  parts.push(isoDate);

  return `${parts.join('-')}.csv`;
}

/**
 * Compute export count summary for UI display.
 */
export function getExportSummary(entries, totalCount, filters = {}, query = '') {
  const exportCount = Array.isArray(entries) ? entries.length : 0;
  const isFiltered =
    (filters?.state && filters.state !== 'ALL') ||
    (filters?.status && filters.status !== 'ALL') ||
    Boolean(query && query.trim());

  return {
    exportCount,
    totalCount: typeof totalCount === 'number' ? totalCount : exportCount,
    isFiltered,
  };
}

/**
 * Trigger a browser download of the generated CSV with UTF-8 BOM for Excel.
 */
export function downloadCompaniesCsv(entries, options = {}) {
  const csv = generateCompaniesCsv(entries);
  const filename = buildCsvFilename({
    ...options,
    count: Array.isArray(entries) ? entries.length : 0,
  });

  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);

  return { filename, count: Array.isArray(entries) ? entries.length : 0 };
}
