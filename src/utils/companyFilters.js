import { searchCompanies } from './searchEngine.js';

export const DEFAULT_FILTERS = Object.freeze({
  state: 'ALL',
  status: 'ALL',
});

/**
 * Filter normalized company records by state and company status.
 */
export function filterCompanies(records, filters = DEFAULT_FILTERS) {
  if (!Array.isArray(records)) return [];
  const state = filters?.state || 'ALL';
  const status = filters?.status || 'ALL';

  if (state === 'ALL' && status === 'ALL') {
    return records;
  }

  return records.filter((record) => {
    if (state !== 'ALL' && record.state !== state) return false;
    if (status !== 'ALL' && record.status !== status) return false;
    return true;
  });
}

/**
 * Combine search query and state/status filters in a single deterministic call.
 */
export function queryAndFilterCompanies(
  searchIndex,
  rawQuery = '',
  filters = DEFAULT_FILTERS
) {
  return searchCompanies(searchIndex, rawQuery, filters);
}

/**
 * Return a new filters object with a single filter key reset to 'ALL'.
 */
export function clearFilter(filters = DEFAULT_FILTERS, key) {
  return {
    ...DEFAULT_FILTERS,
    ...filters,
    [key]: 'ALL',
  };
}

/**
 * Return a fresh default filters object with all filters cleared.
 */
export function clearAllFilters() {
  return { ...DEFAULT_FILTERS };
}

/**
 * Return true if any facet filter or search query is active.
 */
export function hasActiveFilters(filters = DEFAULT_FILTERS, rawQuery = '') {
  const hasFacet =
    (filters?.state && filters.state !== 'ALL') ||
    (filters?.status && filters.status !== 'ALL');
  const hasQuery = typeof rawQuery === 'string' && rawQuery.trim().length > 0;
  return Boolean(hasFacet || hasQuery);
}

/**
 * Return a list of active facet filters for UI chips / badges.
 */
export function getActiveFilterList(filters = DEFAULT_FILTERS) {
  const active = [];
  if (filters?.state && filters.state !== 'ALL') {
    active.push({ key: 'state', label: 'State', value: filters.state });
  }
  if (filters?.status && filters.status !== 'ALL') {
    active.push({ key: 'status', label: 'Status', value: filters.status });
  }
  return active;
}
