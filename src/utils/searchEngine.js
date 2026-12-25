import Fuse from 'fuse.js';
import {
  canonicalizeCompanyName,
  normalizeCompanyRecord,
  normalizeIdentifier,
  normalizeText,
  normalizeWhitespace,
  validateNormalizedRecord,
} from './companyData.js';

export const MAX_QUERY_LENGTH = 160;

const FUSE_OPTIONS = {
  includeScore: true,
  ignoreLocation: true,
  fieldNormWeight: 0.15,
  threshold: 0.5,
  minMatchCharLength: 2,
  shouldSort: true,
};

/**
 * Length-adaptive Fuse score cutoff to prevent short queries ("AB", "ABC")
 * from producing noisy fuzzy matches while keeping typo tolerance on longer words.
 */
function getFuzzyCutoff(termLength) {
  if (termLength <= 2) return -1; // No fuzzy matching for 1-2 char queries
  if (termLength === 3) return 0.2;
  if (termLength === 4) return 0.32;
  return 0.48;
}

const LLPIN_NORMALIZED_RE = /^[A-Z]{3}\d{4}$/;

/**
 * Normalize a raw user query into identifier, text, and canonical forms.
 * Caps overly long queries and reports truncation explicitly.
 */
export function prepareSearchQuery(rawQuery) {
  const cleaned = normalizeWhitespace(rawQuery);
  if (!cleaned) {
    return {
      isEmpty: true,
      isTruncated: false,
      raw: '',
      idQuery: '',
      textQuery: '',
      canonicalQuery: '',
      isIdentifierLike: false,
      identifierKeyword: null,
    };
  }

  const isTruncated = cleaned.length > MAX_QUERY_LENGTH;
  const bounded = isTruncated ? cleaned.slice(0, MAX_QUERY_LENGTH) : cleaned;

  const lower = bounded.toLowerCase();
  if (lower === 'llpin' || lower === 'cin') {
    return {
      isEmpty: false,
      isTruncated,
      raw: bounded,
      idQuery: '',
      textQuery: lower,
      canonicalQuery: lower,
      isIdentifierLike: true,
      identifierKeyword: lower.toUpperCase(),
    };
  }

  // Strip optional "CIN:" / "LLPIN:" prefix when user pastes "CIN U91543..."
  const withoutPrefix = bounded.replace(/^(cin|llpin)\s*[:#-]?\s+/i, '');
  const compact = withoutPrefix.replace(/\s+/g, '');
  const isIdentifierLike = /^[A-Za-z0-9-]+$/.test(compact) && /\d/.test(compact);

  return {
    isEmpty: false,
    isTruncated,
    raw: bounded,
    idQuery: normalizeIdentifier(withoutPrefix),
    textQuery: normalizeText(withoutPrefix),
    canonicalQuery: canonicalizeCompanyName(withoutPrefix),
    isIdentifierLike,
    identifierKeyword: null,
  };
}

function addToIndexMap(map, key, docId) {
  if (!key) return;
  let bucket = map.get(key);
  if (!bucket) {
    bucket = [];
    map.set(key, bucket);
  }
  bucket.push(docId);
}

/**
 * Build O(1) exact lookup maps, a word-token inverted index, and bounded
 * single-key Fuse.js indexes over normalized company records.
 */
export function createCompanySearchIndex(records) {
  const safeRecords = Array.isArray(records) ? records : [];
  const docIdMap = new WeakMap();
  const indexedRecords = new Array(safeRecords.length);

  const idMap = new Map();
  const nameMap = new Map();
  const oldNameMap = new Map();
  const oldNameRecords = [];

  safeRecords.forEach((rawRecord, docId) => {
    if (!rawRecord || typeof rawRecord !== 'object') return;

    // Verify _search integrity before indexing; recompute if missing or tampered
    const record = validateNormalizedRecord(rawRecord).valid
      ? rawRecord
      : normalizeCompanyRecord(rawRecord);

    indexedRecords[docId] = record;
    docIdMap.set(record, docId);

    const s = record._search;
    if (!s) return;

    if (s.hasIdentifier && s.idNormalized) {
      addToIndexMap(idMap, s.idNormalized, docId);
    }
    if (s.nameNormalized) {
      addToIndexMap(nameMap, s.nameNormalized, docId);
    }
    if (s.nameCanonical && s.nameCanonical !== s.nameNormalized) {
      addToIndexMap(nameMap, s.nameCanonical, docId);
    }
    if (s.hasOldName && s.oldNameNormalized) {
      addToIndexMap(oldNameMap, s.oldNameNormalized, docId);
      if (s.oldNameCanonical && s.oldNameCanonical !== s.oldNameNormalized) {
        addToIndexMap(oldNameMap, s.oldNameCanonical, docId);
      }
      oldNameRecords.push(record);
    }
  });

  const validIndexed = indexedRecords.filter(Boolean);
  const nameFuse = new Fuse(validIndexed, {
    ...FUSE_OPTIONS,
    keys: ['_search.nameCanonical'],
  });
  const oldNameFuse = new Fuse(oldNameRecords, {
    ...FUSE_OPTIONS,
    keys: ['_search.oldNameCanonical'],
  });

  return {
    records: indexedRecords,
    docIdMap,
    idMap,
    nameMap,
    oldNameMap,
    nameFuse,
    oldNameFuse,
  };
}

function matchesFilters(record, filters) {
  if (!record || typeof record !== 'object') return false;
  if (!filters) return true;
  if (filters.state && filters.state !== 'ALL' && record.state !== filters.state) {
    return false;
  }
  if (filters.status && filters.status !== 'ALL' && record.status !== filters.status) {
    return false;
  }
  return true;
}

/**
 * Score partial text match quality using word boundaries, token order, and proximity.
 * Returns null if no partial match, or a numeric score in [0, 0.99] (lower is better).
 */
function scorePartialTextMatch(fieldText, textQuery, queryTokens) {
  if (!fieldText || !textQuery) return null;

  // 1. Exact phrase prefix at word boundary (e.g. "ABC Tech Services" for "ABC Tech")
  if (fieldText.startsWith(textQuery)) {
    const nextChar = fieldText[textQuery.length];
    if (nextChar === undefined || nextChar === ' ') {
      return 0.01;
    }
    // 2. Starts with exact query substring (e.g. "ABC Technologies" for "ABC Tech")
    return 0.05;
  }

  const fieldWords = fieldText.split(' ');
  const tokenCount = queryTokens.length;

  // 3. Ordered word-prefix match (all query tokens match word prefixes in order)
  if (tokenCount >= 1) {
    let searchFrom = 0;
    const matchedIndices = [];
    let exactWordMatches = 0;

    for (const qt of queryTokens) {
      let foundIdx = -1;
      for (let i = searchFrom; i < fieldWords.length; i++) {
        if (fieldWords[i].startsWith(qt)) {
          foundIdx = i;
          if (fieldWords[i] === qt) exactWordMatches++;
          break;
        }
      }
      if (foundIdx === -1) break;
      matchedIndices.push(foundIdx);
      searchFrom = foundIdx + 1;
    }

    if (matchedIndices.length === tokenCount) {
      const span = matchedIndices[matchedIndices.length - 1] - matchedIndices[0];
      const startPos = matchedIndices[0];
      const exactPenalty = (tokenCount - exactWordMatches) * 0.01;
      return 0.1 + startPos * 0.02 + span * 0.01 + exactPenalty;
    }
  }

  // 4. Unordered word-prefix match (e.g. "Technologies ABC", "XYZ Technologies ABC")
  if (tokenCount >= 2) {
    const usedWordIndices = new Set();
    const matchedIndices = [];
    let exactWordMatches = 0;

    for (const qt of queryTokens) {
      let foundIdx = -1;
      for (let i = 0; i < fieldWords.length; i++) {
        if (!usedWordIndices.has(i) && fieldWords[i].startsWith(qt)) {
          foundIdx = i;
          if (fieldWords[i] === qt) exactWordMatches++;
          break;
        }
      }
      if (foundIdx === -1) break;
      usedWordIndices.add(foundIdx);
      matchedIndices.push(foundIdx);
    }

    if (matchedIndices.length === tokenCount) {
      const minIdx = Math.min(...matchedIndices);
      const maxIdx = Math.max(...matchedIndices);
      const span = maxIdx - minIdx;
      const exactPenalty = (tokenCount - exactWordMatches) * 0.01;
      return 0.35 + minIdx * 0.02 + span * 0.01 + exactPenalty;
    }
  }

  // 5. Substring match (including mid-word matches like "SuperABC Technologies")
  const subIdx = fieldText.indexOf(textQuery);
  if (subIdx !== -1) {
    return 0.6 + Math.min(subIdx, 50) * 0.005;
  }

  // 6. All tokens appear as substrings somewhere (e.g. "SuperABC Technologies" for "ABC Tech")
  if (tokenCount >= 2 && queryTokens.every((qt) => fieldText.includes(qt))) {
    const firstPos = Math.min(...queryTokens.map((qt) => fieldText.indexOf(qt)));
    return 0.75 + Math.min(firstPos, 50) * 0.003;
  }

  return null;
}

/**
 * Search and rank companies using O(1) exact maps, token-aware partial scoring,
 * and bounded Fuse.js fuzzy fallback.
 */
export function searchCompanies(searchIndex, rawQuery, filters = {}) {
  const records = searchIndex?.records || [];
  const query = prepareSearchQuery(rawQuery);

  if (query.isEmpty) {
    return records
      .filter((record) => Boolean(record) && matchesFilters(record, filters))
      .map((item) => ({
        item,
        matchType: 'none',
        matchReason: null,
        tier: 0,
        score: 0,
      }));
  }

  // Handle literal identifier-type keyword queries ("LLPIN" or "CIN") without
  // falling into fuzzy company-name matching.
  if (query.identifierKeyword) {
    if (query.identifierKeyword === 'LLPIN') {
      return records
        .filter(
          (record) =>
            Boolean(record) &&
            matchesFilters(record, filters) &&
            LLPIN_NORMALIZED_RE.test(record._search?.idNormalized || '')
        )
        .map((item) => ({
          item,
          matchType: 'exact_id',
          matchReason: 'LLPIN record',
          tier: 1,
          score: 0,
        }));
    }
    return [];
  }

  // Deduplicate strictly by dataset docId (never by company_number)
  const candidates = new Map();

  const registerCandidate = (docId, record, candidate) => {
    const existing = candidates.get(docId);
    if (
      !existing ||
      candidate.tier < existing.tier ||
      (candidate.tier === existing.tier && candidate.score < existing.score)
    ) {
      candidates.set(docId, { item: record, ...candidate });
    }
  };

  // Phase 1a: O(1) Exact identifier lookup
  if (query.idQuery && searchIndex.idMap) {
    const idHits = searchIndex.idMap.get(query.idQuery);
    if (idHits) {
      for (const docId of idHits) {
        const record = records[docId];
        if (record && matchesFilters(record, filters)) {
          registerCandidate(docId, record, {
            tier: 1,
            score: 0,
            matchType: 'exact_id',
            matchReason: 'Exact identifier match',
          });
        }
      }
    }
  }

  // Phase 1b: O(1) Exact registered-name lookup
  if (query.textQuery && searchIndex.nameMap) {
    const exactNameIds = new Set([
      ...(searchIndex.nameMap.get(query.textQuery) || []),
      ...(query.canonicalQuery ? searchIndex.nameMap.get(query.canonicalQuery) || [] : []),
    ]);
    for (const docId of exactNameIds) {
      const record = records[docId];
      if (record && matchesFilters(record, filters)) {
        registerCandidate(docId, record, {
          tier: 2,
          score: 0,
          matchType: 'exact_name',
          matchReason: 'Exact registered name match',
        });
      }
    }
  }

  // Phase 1c: O(1) Exact previous-name lookup
  if (query.textQuery && searchIndex.oldNameMap) {
    const exactOldIds = new Set([
      ...(searchIndex.oldNameMap.get(query.textQuery) || []),
      ...(query.canonicalQuery ? searchIndex.oldNameMap.get(query.canonicalQuery) || [] : []),
    ]);
    for (const docId of exactOldIds) {
      const record = records[docId];
      if (record && matchesFilters(record, filters)) {
        registerCandidate(docId, record, {
          tier: 3,
          score: 0,
          matchType: 'exact_old_name',
          matchReason: `Matched previous name: ${record.old_name}`,
        });
      }
    }
  }

  // Phase 1d: Partial identifier & token-aware partial name matching
  const queryTokens = query.textQuery
    .split(' ')
    .filter((t) => t.length >= 1);
  const canonicalTokens = query.canonicalQuery
    ? query.canonicalQuery.split(' ').filter((t) => t.length >= 1)
    : [];
  const canPartialId = query.isIdentifierLike && query.idQuery.length >= 3;
  const canPartialText = query.textQuery.length >= 2;

  if (canPartialId || canPartialText) {
    for (let docId = 0; docId < records.length; docId++) {
      if (candidates.has(docId)) continue;
      const record = records[docId];
      if (!record || !matchesFilters(record, filters)) continue;
      const s = record._search;
      if (!s) continue;

      if (canPartialId && s.hasIdentifier) {
        const isPrefix = s.idNormalized.startsWith(query.idQuery);
        const isMidMatch = query.idQuery.length >= 4 && s.idNormalized.includes(query.idQuery);
        if (isPrefix || isMidMatch) {
          registerCandidate(docId, record, {
            tier: 4,
            score: isPrefix ? 0.05 : 0.15,
            matchType: 'partial_id',
            matchReason: isPrefix ? 'Identifier prefix match' : 'Identifier partial match',
          });
          continue;
        }
      }

      if (canPartialText) {
        const nameScore =
          scorePartialTextMatch(s.nameNormalized, query.textQuery, queryTokens) ??
          (query.canonicalQuery
            ? scorePartialTextMatch(s.nameCanonical, query.canonicalQuery, canonicalTokens)
            : null);

        if (nameScore !== null) {
          registerCandidate(docId, record, {
            tier: 5,
            score: nameScore,
            matchType: 'partial_name',
            matchReason: 'Partial match on registered name',
          });
          continue;
        }

        if (s.hasOldName) {
          const oldScore =
            scorePartialTextMatch(s.oldNameNormalized, query.textQuery, queryTokens) ??
            (query.canonicalQuery
              ? scorePartialTextMatch(s.oldNameCanonical, query.canonicalQuery, canonicalTokens)
              : null);

          if (oldScore !== null) {
            registerCandidate(docId, record, {
              tier: 5.5,
              score: oldScore,
              matchType: 'partial_old_name',
              matchReason: `Matched previous name: ${record.old_name}`,
            });
          }
        }
      }
    }
  }

  // Phase 2: Complete Fuse.js fuzzy fallback (gated on match quality: runs when no exact match found)
  let hasExactMatch = false;
  for (const cand of candidates.values()) {
    if (cand.tier <= 3) {
      hasExactMatch = true;
      break;
    }
  }

  if (
    query.textQuery.length >= 2 &&
    !hasExactMatch &&
    searchIndex?.nameFuse
  ) {
    const fuseTarget = query.canonicalQuery || query.textQuery;
    const rawTokens = fuseTarget.split(' ').filter((t) => t.length >= 2);
    const STOP_TOKENS = new Set(['pvt', 'ltd', 'llp']);
    const meaningfulTokens = rawTokens.filter((t) => !STOP_TOKENS.has(t));
    const uniqueTokens = Array.from(
      new Set(meaningfulTokens.length > 0 ? meaningfulTokens : rawTokens)
    ).slice(0, 6);

    const resolveDocId = (record) => {
      if (!record) return undefined;
      return searchIndex.docIdMap?.get(record);
    };

    const runFuseFallback = (fuseInstance, matchType, tier, reasonBuilder) => {
      if (!fuseInstance) return;

      // 2a: Single-token Fuse search (unbounded to avoid false negatives)
      if (uniqueTokens.length <= 1 && fuseTarget.length <= 64) {
        const cutoff = getFuzzyCutoff(fuseTarget.length);
        if (cutoff >= 0) {
          const wholeResults = fuseInstance.search(fuseTarget);
          for (const res of wholeResults) {
            if (!matchesFilters(res.item, filters)) continue;
            const fuseScore = typeof res.score === 'number' ? res.score : 1;
            if (fuseScore > cutoff) continue;

            const docId = resolveDocId(res.item);
            if (docId === undefined) continue;
            registerCandidate(docId, res.item, {
              tier,
              score: fuseScore,
              matchType,
              matchReason: reasonBuilder(res.item),
            });
          }
        }
      }

      // 2b: Multi-token Fuse intersection without per-token truncation
      if (uniqueTokens.length >= 2) {
        const tokenHits = new Map();

        uniqueTokens.forEach((token, tokenIdx) => {
          const tokenCutoff = getFuzzyCutoff(token.length);
          if (tokenCutoff < 0) return;

          const perTokenResults = fuseInstance.search(token);
          for (const res of perTokenResults) {
            if (!matchesFilters(res.item, filters)) continue;
            const fuseScore = typeof res.score === 'number' ? res.score : 1;
            if (fuseScore > tokenCutoff) continue;

            const docId = resolveDocId(res.item);
            if (docId === undefined) continue;
            let entry = tokenHits.get(docId);
            if (!entry) {
              entry = {
                docId,
                item: res.item,
                tokenScores: new Map(),
              };
              tokenHits.set(docId, entry);
            }

            const prev = entry.tokenScores.get(tokenIdx);
            if (prev === undefined || fuseScore < prev) {
              entry.tokenScores.set(tokenIdx, fuseScore);
            }
          }
        });

        const minRequired =
          uniqueTokens.length >= 3 ? uniqueTokens.length - 1 : uniqueTokens.length;
        for (const entry of tokenHits.values()) {
          if (entry.tokenScores.size < minRequired) continue;
          const scores = Array.from(entry.tokenScores.values());
          const avgScore = scores.reduce((sum, s) => sum + s, 0) / scores.length;

          // If 1 token missed in a 3+ token query, require strong match on remaining tokens
          const isPartialTokenHit = entry.tokenScores.size < uniqueTokens.length;
          if (isPartialTokenHit && avgScore > 0.25) continue;

          registerCandidate(entry.docId, entry.item, {
            tier,
            score: isPartialTokenHit ? avgScore + 0.15 : avgScore,
            matchType,
            matchReason: reasonBuilder(entry.item),
          });
        }
      }
    };

    runFuseFallback(
      searchIndex.nameFuse,
      'fuzzy_name',
      6,
      () => 'Fuzzy match on registered name'
    );

    runFuseFallback(
      searchIndex.oldNameFuse,
      'fuzzy_old_name',
      6.5,
      (item) => `Fuzzy match on previous name (${item.old_name})`
    );
  }

  return Array.from(candidates.values()).sort((a, b) => {
    if (a.tier !== b.tier) return a.tier - b.tier;
    if (a.score !== b.score) return a.score - b.score;
    const nameCmp = (a.item.name || '').localeCompare(b.item.name || '');
    if (nameCmp !== 0) return nameCmp;
    return (a.item.company_number || '').localeCompare(b.item.company_number || '');
  });
}
