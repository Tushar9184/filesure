import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseCompaniesCsv, processCompanyRecords } from '../src/utils/companyData.js';
import {
  createCompanySearchIndex,
  MAX_QUERY_LENGTH,
  prepareSearchQuery,
  searchCompanies,
} from '../src/utils/searchEngine.js';

function loadTestIndex() {
  const csvPath = resolve(process.cwd(), 'data', 'companies.csv');
  const csvText = readFileSync(csvPath, 'utf-8');
  const { records } = parseCompaniesCsv(csvText);
  return createCompanySearchIndex(records);
}

describe('Company Search Engine', () => {
  const index = loadTestIndex();

  it('prioritizes exact CIN matches at rank #1 regardless of casing or hyphens', () => {
    const results = searchCompanies(index, ' u91543-wb1991-ptc100411 ');
    assert.ok(results.length >= 1);
    assert.equal(results[0].item.company_number, 'U91543WB1991PTC100411');
    assert.equal(results[0].matchType, 'exact_id');
  });

  it('supports partial identifiers and trailing 6-digit company numbers', () => {
    const results = searchCompanies(index, '100411');
    assert.ok(results.some((r) => r.item.company_number === 'U91543WB1991PTC100411'));
    assert.equal(results[0].matchType, 'partial_id');
  });

  it('supports LLPIN-style hyphenated identifiers', () => {
    const { records } = processCompanyRecords([
      {
        company_number: 'AAA-1234',
        name: 'Sample Advisors LLP',
        old_name: '',
        state: 'Delhi',
        incorporated: '2022-01-10',
        status: 'Active',
        paid_up_capital_inr: '100000',
      },
    ]);
    const customIndex = createCompanySearchIndex(records);
    const results = searchCompanies(customIndex, 'aaa 1234');
    assert.equal(results.length, 1);
    assert.equal(results[0].matchType, 'exact_id');
  });

  it('prioritizes exact registered-name matches over previous-name matches', () => {
    // "Udayan Healthcare Limited" is both a current name (2 companies) and an old_name (1 company)
    const results = searchCompanies(index, 'Udayan Healthcare Limited');
    assert.ok(results.length >= 3);
    assert.equal(results[0].matchType, 'exact_name');
    assert.equal(results[1].matchType, 'exact_name');
    assert.equal(results[2].matchType, 'exact_old_name');
    assert.equal(results[2].item.old_name, 'Udayan Healthcare Limited');
  });

  it('matches previous company names even with Pvt Ltd vs Private Limited differences', () => {
    const results = searchCompanies(index, 'Everline Foods Private Limited');
    const match = results.find((r) => r.item.company_number === 'U91543WB1991PTC100411');
    assert.ok(match);
    assert.equal(match.matchType, 'exact_old_name');
    assert.ok(match.matchReason.includes('Everline Foods Pvt Ltd'));
  });

  it('handles reasonable spelling mistakes on registered and old names', () => {
    const typoRegistered = searchCompanies(index, 'Chandka Textles');
    assert.ok(typoRegistered.length > 0);
    assert.ok(
      typoRegistered.some((r) => r.item.name.includes('Chandika Textiles'))
    );

    const typoOldName = searchCompanies(index, 'Evrline Foods');
    assert.ok(
      typoOldName.some((r) => r.item.company_number === 'U91543WB1991PTC100411')
    );
  });

  it('returns all distinct companies with similar/identical names without duplicating any record', () => {
    const results = searchCompanies(index, 'Devgiri Chemicals Private Limited');
    const exactMatches = results.filter(
      (r) => r.item.name === 'Devgiri Chemicals Private Limited'
    );
    assert.equal(exactMatches.length, 5);

    const uniqueCins = new Set(results.map((r) => r.item.company_number));
    assert.equal(uniqueCins.size, results.length);
  });

  it('avoids excessive false positives on unrelated queries', () => {
    const unrelated1 = searchCompanies(index, 'Zomato Technologies');
    const unrelated2 = searchCompanies(index, 'qwertyuiopasdfghjkl');
    assert.equal(unrelated1.length, 0);
    assert.equal(unrelated2.length, 0);
  });

  it('handles empty and extremely long queries safely', () => {
    const emptyResults = searchCompanies(index, '   ');
    assert.equal(emptyResults.length, 600);

    const longQuery = 'Chandika '.repeat(100);
    const prepared = prepareSearchQuery(longQuery);
    assert.ok(prepared.raw.length <= MAX_QUERY_LENGTH);

    const longResults = searchCompanies(index, longQuery);
    assert.ok(Array.isArray(longResults));
  });

  it('applies state and status filters alongside search queries', () => {
    const filtered = searchCompanies(index, 'Devgiri Chemicals Private Limited', {
      state: 'Gujarat',
      status: 'Amalgamated',
    });
    assert.ok(filtered.length >= 1);
    assert.ok(
      filtered.every(
        (r) => r.item.state === 'Gujarat' && r.item.status === 'Amalgamated'
      )
    );
  });

  it('preserves distinct companies that share a duplicate company_number', () => {
    const { records } = processCompanyRecords([
      {
        company_number: 'U100',
        name: 'Alpha Technologies',
        old_name: '',
        state: 'Delhi',
        incorporated: '2020-01-01',
        status: 'Active',
        paid_up_capital_inr: '100000',
      },
      {
        company_number: 'U100',
        name: 'Beta Technologies',
        old_name: '',
        state: 'Delhi',
        incorporated: '2020-01-02',
        status: 'Active',
        paid_up_capital_inr: '100000',
      },
      {
        company_number: 'U200',
        name: 'Alpha Technologies',
        old_name: '',
        state: 'Maharashtra',
        incorporated: '2020-01-03',
        status: 'Active',
        paid_up_capital_inr: '100000',
      },
    ]);

    const dupIndex = createCompanySearchIndex(records);
    const results = searchCompanies(dupIndex, 'Alpha Technologies');

    const exactPairs = results
      .filter((r) => r.matchType === 'exact_name')
      .map((r) => `${r.item.company_number}:${r.item.name}`);

    assert.deepEqual(exactPairs, [
      'U100:Alpha Technologies',
      'U200:Alpha Technologies',
    ]);
  });

  it('ranks partial matches by word boundaries, token order, and proximity', () => {
    const { records } = processCompanyRecords([
      {
        company_number: 'U10001MH2020PTC000001',
        name: 'SuperABC Technologies',
        old_name: '',
        state: 'Maharashtra',
        incorporated: '2020-01-01',
        status: 'Active',
        paid_up_capital_inr: '100000',
      },
      {
        company_number: 'U10002MH2020PTC000002',
        name: 'XYZ Technologies ABC',
        old_name: '',
        state: 'Maharashtra',
        incorporated: '2020-01-01',
        status: 'Active',
        paid_up_capital_inr: '100000',
      },
      {
        company_number: 'U10003MH2020PTC000003',
        name: 'Technologies ABC',
        old_name: '',
        state: 'Maharashtra',
        incorporated: '2020-01-01',
        status: 'Active',
        paid_up_capital_inr: '100000',
      },
      {
        company_number: 'U10004MH2020PTC000004',
        name: 'ABC Technology Solutions',
        old_name: '',
        state: 'Maharashtra',
        incorporated: '2020-01-01',
        status: 'Active',
        paid_up_capital_inr: '100000',
      },
      {
        company_number: 'U10005MH2020PTC000005',
        name: 'ABC Technologies',
        old_name: '',
        state: 'Maharashtra',
        incorporated: '2020-01-01',
        status: 'Active',
        paid_up_capital_inr: '100000',
      },
      {
        company_number: 'U10006MH2020PTC000006',
        name: 'ABC Tech Services',
        old_name: '',
        state: 'Maharashtra',
        incorporated: '2020-01-01',
        status: 'Active',
        paid_up_capital_inr: '100000',
      },
    ]);

    const rankIndex = createCompanySearchIndex(records);
    const results = searchCompanies(rankIndex, 'ABC Tech');
    const rankedNames = results.map((r) => r.item.name);

    assert.deepEqual(rankedNames, [
      'ABC Tech Services',
      'ABC Technologies',
      'ABC Technology Solutions',
      'Technologies ABC',
      'XYZ Technologies ABC',
      'SuperABC Technologies',
    ]);
  });

  it('normalizes queries consistently and reports truncation in prepareSearchQuery', () => {
    const hyphenId = prepareSearchQuery('  u63241-up2023 ptc 100000  ');
    assert.equal(hyphenId.isEmpty, false);
    assert.equal(hyphenId.isTruncated, false);
    assert.equal(hyphenId.idQuery, 'U63241UP2023PTC100000');
    assert.equal(hyphenId.isIdentifierLike, true);

    const corpName = prepareSearchQuery('  Girnar  Infra (India)  Private Limited ');
    assert.equal(corpName.textQuery, 'girnar infra india private limited');
    assert.equal(corpName.canonicalQuery, 'girnar infra india pvt ltd');
    assert.equal(corpName.isIdentifierLike, false);

    const tooLong = prepareSearchQuery('A'.repeat(MAX_QUERY_LENGTH + 25));
    assert.equal(tooLong.isTruncated, true);
    assert.equal(tooLong.raw.length, MAX_QUERY_LENGTH);
  });

  it('retrieves misspelled target even when common tokens exceed 40-80 hits', () => {
    const raw = [];
    for (let i = 0; i < 100; i++) {
      raw.push({
        company_number: `U10000MH2020PTC${String(i).padStart(6, '0')}`,
        name: `Alpha Technologies ${i} Private Limited`,
        old_name: '',
        state: 'Maharashtra',
        incorporated: '2020-01-01',
        status: 'Active',
        paid_up_capital_inr: '100000',
      });
    }
    raw.push({
      company_number: 'U10000MH2020PTC999999',
      name: 'Zebra Technologies Private Limited',
      old_name: '',
      state: 'Maharashtra',
      incorporated: '2020-01-01',
      status: 'Active',
      paid_up_capital_inr: '100000',
    });

    const { records } = processCompanyRecords(raw);
    const largeIndex = createCompanySearchIndex(records);

    const results = searchCompanies(largeIndex, 'Zebr Technologies');
    assert.ok(
      results.some((r) => r.item.company_number === 'U10000MH2020PTC999999'),
      'Expected Zebra Technologies to be retrieved despite >100 "Technologies" hits'
    );
  });

  it('handles punctuation and suffix variations consistently across normalized and canonical forms', () => {
    const { records } = processCompanyRecords([
      {
        company_number: 'U10001MH2020PTC000001',
        name: 'ABC Technologies',
        old_name: '',
        state: 'Maharashtra',
        incorporated: '2020-01-01',
        status: 'Active',
        paid_up_capital_inr: '100000',
      },
      {
        company_number: 'U10002MH2020PTC000002',
        name: 'ABC-Technologies',
        old_name: '',
        state: 'Maharashtra',
        incorporated: '2020-01-01',
        status: 'Active',
        paid_up_capital_inr: '100000',
      },
      {
        company_number: 'U10003MH2020PTC000003',
        name: 'ABC & Technologies',
        old_name: '',
        state: 'Maharashtra',
        incorporated: '2020-01-01',
        status: 'Active',
        paid_up_capital_inr: '100000',
      },
      {
        company_number: 'U10004MH2020PTC000004',
        name: 'ABC Technologies Pvt Ltd',
        old_name: '',
        state: 'Maharashtra',
        incorporated: '2020-01-01',
        status: 'Active',
        paid_up_capital_inr: '100000',
      },
    ]);

    const punctIndex = createCompanySearchIndex(records);

    const exactStyle = searchCompanies(punctIndex, 'ABC Technologies');
    assert.equal(exactStyle.length, 4);
    assert.equal(exactStyle[0].tier, 2);

    const prefixStyle = searchCompanies(punctIndex, 'ABC Tech');
    assert.equal(prefixStyle.length, 4);
    assert.ok(prefixStyle.every((r) => r.tier === 5));

    const reversedStyle = searchCompanies(punctIndex, 'Tech ABC');
    assert.equal(reversedStyle.length, 4);
    assert.ok(reversedStyle.every((r) => r.tier === 5 && r.score >= 0.35));
  });

  it('ignores tampered _search metadata during index construction', () => {
    const tamperedRecord = {
      company_number: 'U12345',
      name: 'ABC Technologies',
      old_name: '',
      state: 'Delhi',
      incorporated: '2020-01-01',
      status: 'Active',
      paid_up_capital_inr: 100000,
      _search: {
        idNormalized: 'U99999',
        nameNormalized: 'xyz solutions',
        nameCanonical: 'xyz solutions',
        oldNameNormalized: '',
        oldNameCanonical: '',
        hasOldName: false,
        hasIdentifier: true,
      },
    };

    const safeIndex = createCompanySearchIndex([tamperedRecord]);

    assert.equal(searchCompanies(safeIndex, 'XYZ Solutions').length, 0);
    assert.equal(searchCompanies(safeIndex, 'U99999').length, 0);

    const realNameHits = searchCompanies(safeIndex, 'ABC Technologies');
    assert.equal(realNameHits.length, 1);
    assert.equal(realNameHits[0].item.company_number, 'U12345');

    const realIdHits = searchCompanies(safeIndex, 'U12345');
    assert.equal(realIdHits.length, 1);
    assert.equal(realIdHits[0].item.name, 'ABC Technologies');
  });

  it('resolves docIdMap accurately even when records contain null/invalid gaps', () => {
    const { records } = processCompanyRecords([
      {
        company_number: 'U10001MH2020PTC000001',
        name: 'First Valid Company',
        old_name: '',
        state: 'Maharashtra',
        incorporated: '2020-01-01',
        status: 'Active',
        paid_up_capital_inr: '100000',
      },
      {
        company_number: 'U10002MH2020PTC000002',
        name: 'Second Valid Company',
        old_name: '',
        state: 'Maharashtra',
        incorporated: '2020-01-01',
        status: 'Active',
        paid_up_capital_inr: '100000',
      },
    ]);

    const sparseIndex = createCompanySearchIndex([records[0], null, records[1]]);
    assert.equal(sparseIndex.docIdMap.get(records[1]), 2);

    // Empty query with active state & status filters must not throw on null/hole records
    const emptyFiltered = searchCompanies(sparseIndex, '', {
      state: 'Maharashtra',
      status: 'Active',
    });
    assert.equal(emptyFiltered.length, 2);

    const fuzzyHits = searchCompanies(sparseIndex, 'Secnd Valid');
    assert.equal(fuzzyHits.length, 1);
    assert.equal(fuzzyHits[0].item.company_number, 'U10002MH2020PTC000002');
  });

  it('avoids short-query fuzzy false positives while matching misspelled longer words', () => {
    const { records } = processCompanyRecords([
      {
        company_number: 'U10001MH2020PTC000001',
        name: 'Agro Technologies Private Limited',
        old_name: '',
        state: 'Maharashtra',
        incorporated: '2020-01-01',
        status: 'Active',
        paid_up_capital_inr: '100000',
      },
      {
        company_number: 'U10002MH2020PTC000002',
        name: 'Air Logistics Private Limited',
        old_name: '',
        state: 'Maharashtra',
        incorporated: '2020-01-01',
        status: 'Active',
        paid_up_capital_inr: '100000',
      },
    ]);
    const shortIndex = createCompanySearchIndex(records);

    // Short unrelated queries should not fuzzy-match Agro/Air
    assert.equal(searchCompanies(shortIndex, 'AB').length, 0);
    assert.equal(searchCompanies(shortIndex, 'ABC').length, 0);
    assert.equal(searchCompanies(shortIndex, 'ABCD').length, 0);

    // Misspelled longer words should still match Technologies
    assert.equal(searchCompanies(shortIndex, 'Technologies').length, 1);
    assert.equal(searchCompanies(shortIndex, 'Technologes').length, 1);
    assert.equal(searchCompanies(shortIndex, 'Techonologies').length, 1);
  });

  it('tolerates one missed/severe-typo token in 3+ token queries when remaining tokens match strongly', () => {
    const { records } = processCompanyRecords([
      {
        company_number: 'U10001MH2020PTC000001',
        name: 'Vanguard Technologies India Private Limited',
        old_name: '',
        state: 'Maharashtra',
        incorporated: '2020-01-01',
        status: 'Active',
        paid_up_capital_inr: '100000',
      },
    ]);
    const idx = createCompanySearchIndex(records);
    const hits = searchCompanies(idx, 'Vanguard Xyzqwert India');
    assert.equal(hits.length, 1);
    assert.equal(hits[0].item.company_number, 'U10001MH2020PTC000001');
  });

  it('does not return unrelated companies when searching literal "LLPIN" or "CIN" keywords', () => {
    // On the 600-company dataset (0 LLPINs), "LLPIN" must return 0 results, not 113 fuzzy hits
    assert.equal(searchCompanies(index, 'LLPIN').length, 0);
    assert.equal(searchCompanies(index, 'llpin').length, 0);
    assert.equal(searchCompanies(index, 'CIN').length, 0);

    // Prefixed identifier query "CIN U91543WB1991PTC100411" should still find the company
    const prefixedCin = searchCompanies(index, 'CIN U91543WB1991PTC100411');
    assert.equal(prefixedCin.length, 1);
    assert.equal(prefixedCin[0].item.company_number, 'U91543WB1991PTC100411');
  });
});
