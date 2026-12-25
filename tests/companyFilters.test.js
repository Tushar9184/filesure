import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseCompaniesCsv } from '../src/utils/companyData.js';
import { createCompanySearchIndex } from '../src/utils/searchEngine.js';
import {
  clearAllFilters,
  clearFilter,
  DEFAULT_FILTERS,
  filterCompanies,
  getActiveFilterList,
  hasActiveFilters,
  queryAndFilterCompanies,
} from '../src/utils/companyFilters.js';

function loadFixtures() {
  const csvPath = resolve(process.cwd(), 'data', 'companies.csv');
  const csvText = readFileSync(csvPath, 'utf-8');
  const { records } = parseCompaniesCsv(csvText);
  const index = createCompanySearchIndex(records);
  return { records, index };
}

describe('Company Filtering', () => {
  const { records, index } = loadFixtures();

  it('returns all 600 records when no filters are active', () => {
    const filtered = filterCompanies(records, DEFAULT_FILTERS);
    assert.equal(filtered.length, 600);
    assert.equal(hasActiveFilters(DEFAULT_FILTERS, ''), false);
  });

  it('filters by state accurately', () => {
    const maharashtra = filterCompanies(records, { state: 'Maharashtra', status: 'ALL' });
    assert.equal(maharashtra.length, 60);
    assert.ok(maharashtra.every((r) => r.state === 'Maharashtra'));
  });

  it('filters by company status accurately', () => {
    const active = filterCompanies(records, { state: 'ALL', status: 'Active' });
    assert.equal(active.length, 339);
    assert.ok(active.every((r) => r.status === 'Active'));
  });

  it('combines search query with state and status filters', () => {
    const results = queryAndFilterCompanies(index, 'Everline', {
      state: 'West Bengal',
      status: 'Active',
    });
    assert.ok(results.length >= 1);
    assert.ok(
      results.every(
        (r) => r.item.state === 'West Bengal' && r.item.status === 'Active'
      )
    );
  });

  it('supports clearing individual filters and clearing all filters without mutation', () => {
    const active = { state: 'Karnataka', status: 'Strike Off' };
    assert.equal(getActiveFilterList(active).length, 2);

    const clearedState = clearFilter(active, 'state');
    assert.deepEqual(clearedState, { state: 'ALL', status: 'Strike Off' });
    assert.deepEqual(active, { state: 'Karnataka', status: 'Strike Off' });

    const clearedAll = clearAllFilters();
    assert.deepEqual(clearedAll, DEFAULT_FILTERS);
    assert.equal(hasActiveFilters(clearedAll, ''), false);
  });
});
