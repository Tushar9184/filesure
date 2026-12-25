import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  canonicalizeCompanyName,
  normalizeCompanyRecord,
  normalizeIdentifier,
  parseCompaniesCsv,
  processCompanyRecords,
  validateCompanyRecord,
  validateNormalizedRecord,
} from '../src/utils/companyData.js';

describe('Company Data Layer', () => {
  it('loads, validates, and normalizes all 600 records from data/companies.csv', () => {
    const csvPath = resolve(process.cwd(), 'data', 'companies.csv');
    const csvText = readFileSync(csvPath, 'utf-8');

    const result = parseCompaniesCsv(csvText);

    assert.equal(result.totalRaw, 600);
    assert.equal(result.records.length, 600);
    assert.equal(result.invalidRecords.length, 0);
    assert.equal(result.parseErrors.length, 0);
    assert.equal(result.facets.states.length, 10);
    assert.equal(result.facets.statuses.length, 4);

    const withOldName = result.records.filter((r) => r._search.hasOldName);
    const withoutOldName = result.records.filter((r) => !r._search.hasOldName);
    assert.equal(withOldName.length, 90);
    assert.equal(withoutOldName.length, 510);
  });

  it('does not mutate original records during normalization', () => {
    const original = {
      company_number: ' u63241up2023ptc100000 ',
      name: '  Chandika   Textiles Private Limited ',
      old_name: '',
      state: ' Uttar Pradesh ',
      incorporated: '2023-07-22',
      status: 'Active',
      paid_up_capital_inr: '14200000',
    };
    const snapshot = structuredClone(original);

    const normalized = normalizeCompanyRecord(original);

    assert.deepEqual(original, snapshot);
    assert.equal(normalized.raw.company_number, ' u63241up2023ptc100000 ');
    assert.equal(normalized.company_number, 'u63241up2023ptc100000');
    assert.equal(normalized._search.idNormalized, 'U63241UP2023PTC100000');
    assert.equal(normalized._search.nameNormalized, 'chandika textiles private limited');
    assert.equal(normalized._search.nameCanonical, 'chandika textiles pvt ltd');
    assert.equal(normalized.paid_up_capital_inr, 14200000);
  });

  it('handles missing previous names and missing identifiers gracefully', () => {
    const missingBoth = {
      company_number: '',
      name: 'Test Company Limited',
      old_name: undefined,
      state: 'Delhi',
      incorporated: '2020-01-15',
      status: 'Active',
      paid_up_capital_inr: '500000',
    };

    const normalized = normalizeCompanyRecord(missingBoth);
    assert.equal(normalized.old_name, '');
    assert.equal(normalized._search.hasOldName, false);
    assert.equal(normalized._search.hasIdentifier, false);
    assert.equal(normalized._search.idNormalized, '');

    const validation = validateCompanyRecord(missingBoth, 0);
    assert.equal(validation.valid, false);
    assert.ok(validation.errors.some((e) => e.includes('company_number')));
  });

  it('validates dates and paid-up capital', () => {
    const badRecord = {
      company_number: 'U12345DL2020PTC100001',
      name: 'Bad Date Co',
      old_name: '',
      state: 'Delhi',
      incorporated: '2020-02-30',
      status: 'Active',
      paid_up_capital_inr: '-100',
    };

    const validation = validateCompanyRecord(badRecord, 0);
    assert.equal(validation.valid, false);
    assert.equal(validation.errors.length, 2);
  });

  it('canonicalizes abbreviations, punctuation, and identifiers consistently', () => {
    assert.equal(
      canonicalizeCompanyName('Everline Foods Pvt Ltd'),
      canonicalizeCompanyName('Everline Foods Private Limited')
    );
    assert.equal(
      canonicalizeCompanyName('Girnar Infra (India) Limited'),
      canonicalizeCompanyName('Girnar Infra India Ltd')
    );
    assert.equal(normalizeIdentifier(' u63241-up2023 ptc 100000 '), 'U63241UP2023PTC100000');
  });

  it('filters out invalid rows while keeping valid ones in processCompanyRecords', () => {
    const { records, invalidRecords } = processCompanyRecords([
      {
        company_number: 'U12345MH2021PTC100001',
        name: 'Valid Co Private Limited',
        old_name: '',
        state: 'Maharashtra',
        incorporated: '2021-05-10',
        status: 'Active',
        paid_up_capital_inr: '1000000',
      },
      {
        company_number: '',
        name: '',
        old_name: '',
        state: 'Maharashtra',
        incorporated: 'bad-date',
        status: 'Active',
        paid_up_capital_inr: 'abc',
      },
    ]);

    assert.equal(records.length, 1);
    assert.equal(invalidRecords.length, 1);
  });

  it('detects when _search metadata disagrees with display fields in validateNormalizedRecord', () => {
    const valid = normalizeCompanyRecord({
      company_number: 'U12345',
      name: 'ABC Technologies',
      old_name: '',
      state: 'Delhi',
      incorporated: '2021-05-10',
      status: 'Active',
      paid_up_capital_inr: '1000000',
    });
    assert.equal(validateNormalizedRecord(valid).valid, true);

    const tampered = {
      ...valid,
      _search: {
        ...valid._search,
        idNormalized: 'U99999',
        nameNormalized: 'xyz solutions',
      },
    };
    const check = validateNormalizedRecord(tampered);
    assert.equal(check.valid, false);
    assert.ok(check.errors.some((e) => e.includes('idNormalized')));
    assert.ok(check.errors.some((e) => e.includes('nameNormalized')));
  });
});
