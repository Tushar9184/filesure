import Papa from 'papaparse';

export const COMPANY_CSV_COLUMNS = [
  'company_number',
  'name',
  'old_name',
  'state',
  'incorporated',
  'status',
  'paid_up_capital_inr',
];

const REQUIRED_FIELDS = [
  'company_number',
  'name',
  'state',
  'incorporated',
  'status',
  'paid_up_capital_inr',
];

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Collapse consecutive whitespace and trim ends.
 */
export function normalizeWhitespace(value) {
  if (value === null || value === undefined) return '';
  return String(value).trim().replace(/\s+/g, ' ');
}

/**
 * Normalize a company identifier (CIN / LLPIN / company number) for matching.
 * Strips whitespace and hyphens and converts to uppercase.
 */
export function normalizeIdentifier(value) {
  const cleaned = normalizeWhitespace(value);
  if (!cleaned) return '';
  return cleaned.replace(/[\s-]+/g, '').toUpperCase();
}

/**
 * Normalize free-text company names for case- and punctuation-insensitive matching.
 */
export function normalizeText(value) {
  const cleaned = normalizeWhitespace(value);
  if (!cleaned) return '';
  return cleaned
    .toLowerCase()
    .replace(/[().,&\-_/]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Canonicalize corporate legal suffixes so "Private Limited" and "Pvt Ltd"
 * (and "Limited" / "Ltd") score equivalently in search.
 */
export function canonicalizeCompanyName(value) {
  const normalized = normalizeText(value);
  if (!normalized) return '';
  return normalized
    .replace(/\bpvt\.?\s+ltd\.?\b/g, 'pvt ltd')
    .replace(/\bprivate\s+limited\b/g, 'pvt ltd')
    .replace(/\blimited\b/g, 'ltd')
    .replace(/\s+/g, ' ')
    .trim();
}

function isValidIsoDate(dateStr) {
  if (!ISO_DATE_RE.test(dateStr)) return false;
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

/**
 * Validate a single raw company record without mutating it.
 * Missing `old_name` is valid; missing required fields or invalid types are flagged.
 */
export function validateCompanyRecord(rawRecord, index = 0) {
  const errors = [];

  if (!rawRecord || typeof rawRecord !== 'object') {
    return { valid: false, errors: ['Record is not a valid object'], index };
  }

  for (const field of REQUIRED_FIELDS) {
    const val = normalizeWhitespace(rawRecord[field]);
    if (!val) {
      errors.push(`Missing required field: ${field}`);
    }
  }

  const incorporated = normalizeWhitespace(rawRecord.incorporated);
  if (incorporated && !isValidIsoDate(incorporated)) {
    errors.push(`Invalid incorporation date: ${incorporated}`);
  }

  const capitalRaw = normalizeWhitespace(rawRecord.paid_up_capital_inr);
  if (capitalRaw) {
    const capitalNum = Number(capitalRaw);
    if (!Number.isFinite(capitalNum) || capitalNum < 0) {
      errors.push(`Invalid paid_up_capital_inr: ${capitalRaw}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    index,
  };
}

/**
 * Normalize a raw company record into a search-ready structure without
 * mutating the input or losing any original fields.
 */
export function normalizeCompanyRecord(rawRecord) {
  const safe = rawRecord && typeof rawRecord === 'object' ? rawRecord : {};

  // Preserve original values verbatim (trimmed only for display safety if needed,
  // while keeping exact raw snapshot in `raw`).
  const rawSnapshot = {
    company_number: safe.company_number ?? '',
    name: safe.name ?? '',
    old_name: safe.old_name ?? '',
    state: safe.state ?? '',
    incorporated: safe.incorporated ?? '',
    status: safe.status ?? '',
    paid_up_capital_inr: safe.paid_up_capital_inr ?? '',
  };

  const companyNumber = normalizeWhitespace(safe.company_number);
  const name = normalizeWhitespace(safe.name);
  const oldName = normalizeWhitespace(safe.old_name);
  const state = normalizeWhitespace(safe.state);
  const incorporated = normalizeWhitespace(safe.incorporated);
  const status = normalizeWhitespace(safe.status);
  const capitalParsed = Number(normalizeWhitespace(safe.paid_up_capital_inr));
  const paidUpCapitalInr = Number.isFinite(capitalParsed) ? capitalParsed : null;

  const idNormalized = normalizeIdentifier(companyNumber);
  const nameNormalized = normalizeText(name);
  const nameCanonical = canonicalizeCompanyName(name);
  const oldNameNormalized = normalizeText(oldName);
  const oldNameCanonical = canonicalizeCompanyName(oldName);

  return {
    company_number: companyNumber,
    name,
    old_name: oldName,
    state,
    incorporated,
    status,
    paid_up_capital_inr: paidUpCapitalInr,
    raw: Object.freeze(rawSnapshot),
    _search: Object.freeze({
      idNormalized,
      nameNormalized,
      nameCanonical,
      oldNameNormalized,
      oldNameCanonical,
      hasOldName: Boolean(oldNameNormalized),
      hasIdentifier: Boolean(idNormalized),
    }),
  };
}

/**
 * Verify that a record's `_search` metadata matches its actual display fields.
 */
export function validateNormalizedRecord(record) {
  const errors = [];
  if (!record || typeof record !== 'object' || !record._search) {
    return { valid: false, errors: ['Missing _search metadata'] };
  }

  const expectedId = normalizeIdentifier(record.company_number);
  const expectedName = normalizeText(record.name);
  const expectedNameCanonical = canonicalizeCompanyName(record.name);
  const expectedOldName = normalizeText(record.old_name);
  const expectedOldNameCanonical = canonicalizeCompanyName(record.old_name);

  if (record._search.idNormalized !== expectedId) {
    errors.push('idNormalized does not match company_number');
  }
  if (record._search.nameNormalized !== expectedName) {
    errors.push('nameNormalized does not match name');
  }
  if (record._search.nameCanonical !== expectedNameCanonical) {
    errors.push('nameCanonical does not match name');
  }
  if (record._search.oldNameNormalized !== expectedOldName) {
    errors.push('oldNameNormalized does not match old_name');
  }
  if (record._search.oldNameCanonical !== expectedOldNameCanonical) {
    errors.push('oldNameCanonical does not match old_name');
  }
  if (record._search.hasOldName !== Boolean(expectedOldName)) {
    errors.push('hasOldName does not match old_name');
  }
  if (record._search.hasIdentifier !== Boolean(expectedId)) {
    errors.push('hasIdentifier does not match company_number');
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Validate and normalize an array of raw company records.
 * Returns normalized valid records, invalid record diagnostics, and dynamic facets.
 */
export function processCompanyRecords(rawRecords) {
  if (!Array.isArray(rawRecords)) {
    return {
      records: [],
      invalidRecords: [],
      facets: { states: [], statuses: [] },
      totalRaw: 0,
    };
  }

  const records = [];
  const invalidRecords = [];
  const stateSet = new Set();
  const statusSet = new Set();

  rawRecords.forEach((rawRecord, index) => {
    const validation = validateCompanyRecord(rawRecord, index);
    if (!validation.valid) {
      invalidRecords.push({
        index,
        errors: validation.errors,
        raw: rawRecord,
      });
      return;
    }

    const normalized = normalizeCompanyRecord(rawRecord);
    records.push(normalized);
    if (normalized.state) stateSet.add(normalized.state);
    if (normalized.status) statusSet.add(normalized.status);
  });

  return {
    records,
    invalidRecords,
    facets: {
      states: Array.from(stateSet).sort((a, b) => a.localeCompare(b)),
      statuses: Array.from(statusSet).sort((a, b) => a.localeCompare(b)),
    },
    totalRaw: rawRecords.length,
  };
}

/**
 * Parse a CSV string using PapaParse, then validate and normalize all rows.
 */
export function parseCompaniesCsv(csvText) {
  if (typeof csvText !== 'string' || !csvText.trim()) {
    return {
      records: [],
      invalidRecords: [],
      parseErrors: ['CSV input is empty or not a string'],
      facets: { states: [], statuses: [] },
      totalRaw: 0,
    };
  }

  const parsed = Papa.parse(csvText, {
    header: true,
    skipEmptyLines: 'greedy',
  });

  const processed = processCompanyRecords(parsed.data);
  const parseErrors = (parsed.errors || []).map(
    (err) => err.message || 'Unknown CSV parse error'
  );

  return {
    ...processed,
    parseErrors,
  };
}
