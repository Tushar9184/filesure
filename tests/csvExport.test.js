import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import Papa from 'papaparse';
import { parseCompaniesCsv, processCompanyRecords } from '../src/utils/companyData.js';
import {
  buildCsvFilename,
  CSV_EXPORT_HEADERS,
  generateCompaniesCsv,
  getExportSummary,
} from '../src/utils/csvExport.js';

describe('CSV Export', () => {
  const csvPath = resolve(process.cwd(), 'data', 'companies.csv');
  const { records } = parseCompaniesCsv(readFileSync(csvPath, 'utf-8'));

  it('exports all 600 companies with meaningful headers when unfiltered', () => {
    const csvOutput = generateCompaniesCsv(records);
    const parsed = Papa.parse(csvOutput, { header: true });

    assert.deepEqual(parsed.meta.fields, CSV_EXPORT_HEADERS);
    assert.equal(parsed.data.length, 600);

    const firstRow = parsed.data[0];
    assert.equal(firstRow['Company Number (CIN)'], 'U63241UP2023PTC100000');
    assert.equal(firstRow['Company Name'], 'Chandika Textiles Private Limited');
    assert.equal(firstRow['Previous Name'], '');
    assert.equal(firstRow['State'], 'Uttar Pradesh');
    assert.equal(firstRow['Incorporated Date'], '2023-07-22');
    assert.equal(firstRow['Status'], 'Strike Off');
    assert.equal(firstRow['Paid-up Capital (INR)'], '14200000');
  });

  it('exports only filtered records when filters are active and preserves raw values', () => {
    const subset = records.filter((r) => r.state === 'Telangana' && r.status === 'Active');
    const csvOutput = generateCompaniesCsv(subset);
    const parsed = Papa.parse(csvOutput, { header: true });

    assert.equal(parsed.data.length, subset.length);
    assert.ok(parsed.data.every((row) => row['State'] === 'Telangana' && row['Status'] === 'Active'));
  });

  it('escapes commas, quotation marks, and newlines correctly', () => {
    const { records: specialRecords } = processCompanyRecords([
      {
        company_number: 'U12345MH2022PTC100001',
        name: 'Alpha, "Beta" & Co\nPrivate Limited',
        old_name: 'Old, "Name" Pvt Ltd',
        state: 'Maharashtra',
        incorporated: '2022-04-01',
        status: 'Active',
        paid_up_capital_inr: '2500000',
      },
    ]);

    const csvOutput = generateCompaniesCsv(specialRecords);
    const parsed = Papa.parse(csvOutput, { header: true });

    assert.equal(parsed.data.length, 1);
    assert.equal(parsed.data[0]['Company Name'], 'Alpha, "Beta" & Co\nPrivate Limited');
    assert.equal(parsed.data[0]['Previous Name'], 'Old, "Name" Pvt Ltd');
  });

  it('builds sensible filenames and accurate export summaries', () => {
    const fixedDate = new Date('2026-12-24T00:00:00Z');

    const allName = buildCsvFilename({ count: 600, date: fixedDate });
    assert.equal(allName, 'filesure-companies-all-600-2026-12-24.csv');

    const filteredName = buildCsvFilename({
      query: 'Bluepeak Infra',
      filters: { state: 'Rajasthan', status: 'Active' },
      count: 3,
      date: fixedDate,
    });
    assert.equal(
      filteredName,
      'filesure-companies-rajasthan-active-q-bluepeak-infra-3-2026-12-24.csv'
    );

    const summary = getExportSummary(
      new Array(12),
      600,
      { state: 'Karnataka', status: 'ALL' },
      ''
    );
    assert.deepEqual(summary, {
      exportCount: 12,
      totalCount: 600,
      isFiltered: true,
    });
  });
});
