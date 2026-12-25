# FileSure — Development Chat History

This file contains the conversation history between the user and Antigravity during the design, implementation, audit, and deployment of the FileSure company search application.

---

## User (Turn 1)
*Timestamp: 2026-12-24T15:25:55Z*

You are a Senior Full-Stack Engineer, Product Designer,
Search Engineer and Technical Lead.

I have a take-home assignment from FileSure.

The task is to build a professional company search application
over a dataset of 600 fictional Indian companies.

Requirements:

1. Search by registered company name.
2. Search by previous/old company names.
3. Search by CIN, LLPIN or company number.
4. Support spelling mistakes and fuzzy matching.
5. Display enough information to distinguish similar companies.
6. Filter by state and company status.
7. Show helpful empty states.
8. Download company records as CSV.
9. Responsive design for desktop and mobile.
10. Deploy publicly using a free hosting platform.

Technology:
- React
- Vite
- JavaScript
- Tailwind CSS
- Fuse.js
- PapaParse

Design direction:
- Professional financial technology product.
- Light theme.
- White/off-white background.
- Deep forest green as the primary accent.
- Excellent typography and spacing.
- Minimal, clean and trustworthy.
- No generic AI dashboard appearance.

Rules:
- Do not invent dataset fields.
- Do not assume the data structure.
- Do not introduce unnecessary libraries.
- Use reusable components.
- Handle errors and edge cases.
- Make the application production-conscious.
- Explain important architectural decisions.

We will build this in small stages.
Do not generate the entire application at once.

First, explain the architecture and development plan.
Wait for my approval before implementation.

---

### Assistant
*Timestamp: 2026-12-24T15:26:04Z*

Here is the proposed architecture and staged development plan for the FileSure company search application.

> [!NOTE]
> `c:\filesure` is currently empty. In keeping with the rule not to invent fields or assume the data structure, **Stage 1** starts by inspecting the actual dataset once you provide or place it in the workspace.

---

### 1. System Architecture

Because the dataset contains **600 records**, the entire search, filtering, and export pipeline can run client-side with zero backend latency and straightforward static deployment.

#### A. Data & Normalization Layer (`src/utils/companyData.js`)
- **Schema-driven mapping:** Once the dataset (CSV via PapaParse or JSON) is inspected, we will define a single adapter/normalizer that maps raw dataset fields into a consistent internal view model without inventing or dropping attributes.
- **Search normalization:** Store both display values and normalized forms (lowercased, trimmed, collapsed whitespace, stripped punctuation for IDs) so identifier and name matching stay resilient to formatting differences.
- **Dynamic facets:** Derive distinct `State` and `Company Status` filter options directly from the loaded dataset rather than hardcoding lists.

#### B. Hybrid Search Engine (`src/utils/searchEngine.js`)
Relying on fuzzy search alone can bury exact CIN/LLPIN matches or penalize short queries. We will use a two-tier client-side pipeline:
1. **Exact / Prefix ID Fast-Path:** Normalize the query (strip spaces/hyphens, uppercase) and check for exact or prefix matches on CIN / LLPIN / company number first. Exact ID matches rank at the top.
2. **Fuzzy Name Search (Fuse.js):** Configure Fuse.js with weighted keys:
   - Registered company name (highest weight)
   - Previous / old company names (high weight, supporting arrays or delimited strings depending on the dataset)
   - Identifier fields (lower fuzzy weight as a fallback for minor typos)
   - `ignoreLocation: true` and a tuned `threshold` (typically `0.3`–`0.35`, tuned against real queries) to handle spelling mistakes without flooding results with noise.
3. **Match Attribution:** Capture *which* field matched (e.g., `Matched on previous name: ...` or `Matched on CIN`) so the UI can explain why a result appeared—critical when searching old company names.
4. **Filter Composition:** Apply `State` and `Company Status` filters deterministically on top of search results (or across the full dataset when the query is empty).

#### C. UI & Component Architecture
Reusable, single-responsibility components under `src/components/`:
- **`Header`:** Brand bar, dataset summary/count, and primary CSV export action.
- **`SearchBar`:** Debounced input with clear button, keyboard focus shortcut (`/`), and subtle helper hint for supported query types (Name, Old Name, CIN/LLPIN).
- **`FilterBar`:** `State` and `Company Status` dropdowns/selectors, active filter chips, and a one-click "Reset filters" control.
- **`ResultsList` & `CompanyCard`:** Clean, high-legibility list/card layout showing disambiguating details (status badge, CIN/LLPIN, state, incorporation/entity details from the dataset, and previous names when applicable).
- **`EmptyState`:** Context-aware states for:
  - *No matches for query + active filters* (with quick actions to clear filters or broaden search)
  - *Data load / parse error* (graceful fallback message)
- **`CsvExportButton`:** Exports the currently visible/filtered result set (or full dataset when unfiltered) using `Papa.unparse`, with CSV formula-injection neutralization and UTF-8 BOM for clean Excel opening.

#### D. Design Direction
- **Palette:** Off-white canvas (`#F8FAF9` / `#FAFAFA`), crisp white cards (`#FFFFFF`) with subtle hairline borders (`#E2E8F0`), slate/charcoal text hierarchy, and **deep forest green** (`#14532D` / `#166534`) for primary actions, active states, and focus rings.
- **Status semantics:** Muted, accessible pill badges (e.g., active in soft emerald, struck-off/dissolved in muted red/amber) so similar companies are distinguishable at a glance.
- **Responsive layout:** Single-column stacked filters and cards on mobile; structured filter bar + scannable multi-column card metadata on desktop.

---

### 2. Staged Development Plan

We will build and verify one stage at a time:

1. **Stage 1 — Dataset Inspection & Project Setup**
   - Inspect the 600-company dataset file to confirm exact field names, types, and edge cases (missing values, multiple previous names, ID formats).
   - Scaffold the Vite + React + JavaScript + Tailwind CSS project with `fuse.js` and `papaparse`, plus the design tokens and typography.
2. **Stage 2 — Data Normalization & Search/Filter Engine**
   - Implement the dataset loader/normalizer, hybrid exact-ID + Fuse.js search engine, and State/Status filter logic.
   - Verify search accuracy against sample queries (exact name, previous name, typoed name, partial/exact CIN/LLPIN).
3. **Stage 3 — Core UI & Disambiguation**
   - Build `SearchBar`, `FilterBar`, `CompanyCard`, `ResultsList`, and `EmptyState` with responsive desktop/mobile styling.
4. **Stage 4 — CSV Export & Edge-Case Hardening**
   - Implement `Papa.unparse` CSV download for filtered results, formula-injection sanitization, error boundaries/states, and accessibility checks.
5. **Stage 5 — Build Verification & Deployment Setup**
   - Run production build (`npm run build`), test the built output, and prepare deployment configuration for a free static host (e.g., Vercel or Cloudflare Pages / Netlify).

---

### Next Step
Please:
1. Confirm if you approve this architecture and staged plan (or let me know any adjustments you want).
2. Share or place the 600-company dataset file in `c:\filesure` so I can inspect its exact schema before starting **Stage 1**.

---

## User (Turn 2)
*Timestamp: 2026-12-24T15:28:03Z*

Inspect the uploaded dataset containing 600 fictional companies.

I want you to analyze the actual data before writing code.

Report:

1. Total records.
2. All available fields.
3. Data types of each field.
4. Missing values.
5. Duplicate records.
6. Duplicate company names.
7. Available company statuses.
8. Available states.
9. How previous names are represented.
10. How company identifiers are represented.
11. Any malformed or inconsistent records.

Identify potential search edge cases.

Do not modify the dataset.
Do not generate fake records.
Do not assume fields that are not present.

At the end, recommend a suitable normalized search data structure
without losing any original information.

---

### Assistant
*Timestamp: 2026-12-24T15:30:29Z*

I have inspected all **600 records** in the provided CSV dataset. Below is the complete data audit, search edge-case analysis, and recommended normalized search structure.

---

### 1–11. Dataset Audit

| # | Metric / Property | Finding |
| :--- | :--- | :--- |
| **1** | **Total records** | **600** data rows (601 lines including header) |
| **2** | **Available fields (7)** | `company_number`, `name`, `old_name`, `state`, `incorporated`, `status`, `paid_up_capital_inr` |
| **3** | **Data types** | • `company_number`: `string` (21-char CIN)<br>• `name`: `string`<br>• `old_name`: `string` (empty string when absent)<br>• `state`: `string` (categorical)<br>• `incorporated`: `string` (ISO date `YYYY-MM-DD`, `1985-01-05` to `2024-12-17`)<br>• `status`: `string` (categorical)<br>• `paid_up_capital_inr`: `integer` (numeric string in CSV; `200,000` to `49,900,000`) |
| **4** | **Missing values** | • `old_name`: **510** empty (`85%`), **90** populated (`15%`)<br>• All other 6 fields: **0** missing or empty values |
| **5** | **Duplicate records** | • **0** exact duplicate rows<br>• **0** duplicate `company_number` values (all 600 are unique) |
| **6** | **Duplicate company names** | **132** distinct `name` values appear more than once (**176** extra rows; **308** total records share an exact `name` with at least one other record).<br>Top repeats (5× each): `Devgiri Chemicals Private Limited`, `Kaveriya Trading Private Limited`, `Manthan Logistics Private Limited`, `Vasundhra Chemicals Private Limited`. |
| **7** | **Available company statuses (4)** | `Active` (339), `Amalgamated` (91), `Strike Off` (85), `Under Liquidation` (85) |
| **8** | **Available states (10)** | `Delhi` (70), `Uttar Pradesh` (70), `Gujarat` (67), `Rajasthan` (65), `Karnataka` (62), `Maharashtra` (60), `West Bengal` (57), `Kerala` (52), `Tamil Nadu` (52), `Telangana` (45) |
| **9** | **Previous names (`old_name`)** | Stored as a **single plain string** per row (0 multi-value delimiters like `;`, `\|`, `/`, or `,`). **35** of the 90 populated values use `Pvt Ltd` (e.g., `Everline Foods Pvt Ltd`), while the rest use `Private Limited` or `Limited`. |
| **10** | **Company identifiers (`company_number`)** | All 600 strictly match the 21-character Indian **CIN** format `^[LU]\d{5}[A-Z]{2}\d{4}(PTC\|PLC)\d{6}$`. All start with `U` (Unlisted); **506** `PTC` (Private) and **94** `PLC` (Public). There are **0 LLPINs** in this dataset. |
| **11** | **Malformed / inconsistent records** | **0** structural errors: 0 column-count mismatches, 0 invalid dates, 0 non-integer capital values, 0 CIN format errors, 0 `state`↔CIN-code mismatches, 0 `incorporated`↔CIN-year mismatches, and 0 `PTC`/`PLC`↔name-suffix mismatches.<br>Only **stylistic variations** exist: `Pvt Ltd` vs `Private Limited` in `old_name`, and `(India)` (20 records) vs `India` (191 records) in `name`. |

---

### Identified Search Edge Cases

1. **Heavy Name Collisions (Disambiguation):**
   Because 132 company names repeat (up to 5× across different states, statuses, incorporation dates, and capitals), results *must* clearly display `company_number`, `state`, `status`, `incorporated`, and `paid_up_capital_inr` so users can distinguish identical names.
2. **Abbreviation Mismatch (`Pvt Ltd` vs `Private Limited`):**
   A user typing `Everline Foods Private Limited` should still match `old_name: "Everline Foods Pvt Ltd"` cleanly, and vice versa (`Pvt Ltd` / `Pvt. Ltd.` / `Ltd` ↔ `Private Limited` / `Limited`).
3. **Parenthetical `(India)` Variation:**
   A user searching `Girnar Infra India Limited` should match `Girnar Infra (India) Limited`, and vice versa.
4. **Current Name vs. Old Name Overlap:**
   Some `old_name` values (e.g., `Udayan Healthcare Limited`, `Devgiri Chemicals Limited`) also exist as current `name` values for other companies. The UI should rank current-name / exact-ID matches appropriately and explicitly label when a result matched via `old_name` (e.g., `Formerly: Udayan Healthcare Limited`).
5. **Identifier Queries (Full, Partial, or Whitespace/Hyphenated):**
   Users may paste a full 21-char CIN (`U63241UP2023PTC100000`), type a lowercase/spaced CIN, or search the trailing 6-digit registration number (`100000`) or embedded state/year segment (`UP2023PTC`).
6. **Zero-Match Filter Combinations:**
   Combining a valid search query with restrictive `State` + `Status` filters can yield 0 results even though matches exist in other states/statuses—the empty state should distinguish "no matches at all" from "no matches with current filters" and offer one-click filter reset.

---

### Recommended Normalized Search Data Structure

Without modifying or dropping any original CSV fields, each parsed record can be normalized into:

```js
{
  // Original fields preserved verbatim (for display & CSV export)
  company_number: "U91543WB1991PTC100411",
  name: "Quillon Agro India Private Limited",
  old_name: "Everline Foods Pvt Ltd", // "" when absent
  state: "West Bengal",
  incorporated: "1991-10-04",         // YYYY-MM-DD
  status: "Active",
  paid_up_capital_inr: 47400000,      // parsed integer

  // Derived search-only fields (excluded from CSV export)
  _search: {
    idNormalized: "U91543WB1991PTC100411",
    nameNormalized: "quillon agro india private limited",
    nameCanonical: "quillon agro india pvt ltd",       // standardized abbreviations & punctuation
    oldNameNormalized: "everline foods pvt ltd",
    oldNameCanonical: "everline foods pvt ltd",
  }
}
```

**Why this structure works well:**
- **Zero data loss:** Original fields remain untouched for rendering and `Papa.unparse` CSV export.
- **Better fuzzy accuracy:** Indexing both normalized and canonicalized forms (stripping parentheses around `(India)` and unifying `Private Limited` ↔ `Pvt Ltd`, `Limited` ↔ `Ltd`) ensures abbreviations and punctuation never penalize Fuse.js scores.
- **Fast ID lookup:** `idNormalized` supports instant exact/prefix/substring matching for CINs and trailing company numbers before falling back to Fuse.js.

---

### Ready for Stage 1?
If you approve this analysis and normalized structure, I will proceed with **Stage 1: Project Setup & Dataset Integration** (scaffolding Vite + React + Tailwind CSS + Fuse.js + PapaParse and placing the unmodified CSV in the app).

---

## User (Turn 3)
*Timestamp: 2026-12-24T15:31:11Z*

Now initialize the React + Vite JavaScript project.

Requirements:

- Set up Tailwind CSS using the currently supported setup.
- Install Fuse.js and PapaParse.
- Configure a clean folder structure.
- Create the main application entry point.
- Create a basic responsive layout.
- Configure reusable design tokens.
- Create a README with setup instructions.

Keep the architecture simple.

Do not implement search functionality yet.

Provide:
1. Files created.
2. Dependencies installed.
3. Commands to run.
4. How to verify the application works.

---

### Assistant
*Timestamp: 2026-12-24T15:31:51Z*

Installing project dependencies (`npm install`) now — waiting for it to finish.

---

## User (Turn 4)
*Timestamp: 2026-12-24T15:37:37Z*

Implement the company data layer using the actual dataset.

Requirements:

- Load the dataset correctly.
- Validate records.
- Normalize company records for searching.
- Preserve original values for display and CSV export.
- Handle missing previous names.
- Handle missing identifiers.
- Handle inconsistent capitalization and whitespace.
- Avoid mutating the original records.

Create reusable functions for:
- Loading company data.
- Normalizing company records.
- Validating records.

Add basic tests for the data layer.

Explain the data flow.
Do not implement the search UI yet.

---

### Assistant
*Timestamp: 2026-12-24T15:38:54Z*

I have completed the project setup and implemented the **company data layer** against [companies.csv](file:///c:/filesure/data/companies.csv). No search UI has been implemented yet.

---

### 1. Files Created & Updated

- **Project & Build Config:**
  - [package.json](file:///c:/filesure/package.json) — Dependencies (`react`, `react-dom`, `fuse.js`, `papaparse`) and devDependencies (`@tailwindcss/vite`, `@vitejs/plugin-react`, `tailwindcss`), plus `dev`, `build`, `preview`, and `test` scripts.
  - [vite.config.js](file:///c:/filesure/vite.config.js) — Vite configured with `@vitejs/plugin-react` and `@tailwindcss/vite`.
  - [index.html](file:///c:/filesure/index.html) — Entry HTML with Inter and JetBrains Mono fonts.
  - [README.md](file:///c:/filesure/README.md) — Setup, structure, and local development instructions.
- **Styling & Layout Shell:**
  - [src/index.css](file:///c:/filesure/src/index.css) — Tailwind v4 `@import "tailwindcss"` and `@theme` design tokens (off-white canvas, white surface, deep forest green primary accent, status semantics).
  - [src/components/Layout.jsx](file:///c:/filesure/src/components/Layout.jsx) — Responsive header, main container, and footer shell.
  - [src/App.jsx](file:///c:/filesure/src/App.jsx) & [src/main.jsx](file:///c:/filesure/src/main.jsx) — Root entry point.
- **Company Data Layer & Tests:**
  - [src/utils/companyData.js](file:///c:/filesure/src/utils/companyData.js) — Reusable CSV parsing, validation, and normalization functions.
  - [src/data/loadCompanies.js](file:///c:/filesure/src/data/loadCompanies.js) — Vite `?raw` loader for [companies.csv](file:///c:/filesure/data/companies.csv).
  - [tests/companyData.test.js](file:///c:/filesure/tests/companyData.test.js) — 6 unit tests using Node's built-in `node:test` runner.

---

### 2. Data Flow

1. **Load (`loadCompanies` / `parseCompaniesCsv`):**
   Reads the raw CSV text via PapaParse (`header: true, skipEmptyLines: 'greedy'`) and forwards parsed rows to `processCompanyRecords`.
2. **Validate (`validateCompanyRecord`):**
   Checks each row without mutating it:
   - Requires non-empty `company_number`, `name`, `state`, `incorporated`, `status`, and `paid_up_capital_inr`.
   - Allows empty `old_name` (510 of 600 records).
   - Verifies `incorporated` is a valid `YYYY-MM-DD` calendar date and `paid_up_capital_inr` is a non-negative finite number.
   - Invalid rows are isolated into `invalidRecords` instead of crashing the app.
3. **Normalize (`normalizeCompanyRecord`):**
   Produces a new object without mutating the input:
   - Preserves an immutable `raw` snapshot of the original CSV values for exact CSV export.
   - Normalizes display fields (trimmed whitespace, parsed integer `paid_up_capital_inr`).
   - Attaches `_search` metadata:
     - `idNormalized`: uppercase, stripped of spaces/hyphens (handles missing IDs as `""`).
     - `nameNormalized` & `oldNameNormalized`: lowercase, punctuation-collapsed text.
     - `nameCanonical` & `oldNameCanonical`: standardizes `Private Limited` → `pvt ltd` and `Limited` → `ltd` so abbreviation differences don't hurt search.
     - `hasOldName` and `hasIdentifier` flags.
4. **Facet Extraction (`processCompanyRecords`):**
   Collects sorted unique `states` (10) and `statuses` (4) dynamically from valid records.

---

### 3. Verification

Ran `npm test` and `npm run build`:
- **`npm test`:** All **6 / 6** tests in [companyData.test.js](file:///c:/filesure/tests/companyData.test.js) passed (including loading all **600** records from [companies.csv](file:///c:/filesure/data/companies.csv) with **0** invalid records and **0** parse errors).
- **`npm run build`:** Vite production build succeeded in `1.03s`.

---

### 4. Commands to Run

```bash
npm run dev      # Start local dev server
npm test         # Run data layer unit tests
npm run build    # Build production bundle
npm run preview  # Preview production build
```

Ready for the next stage (implementing the hybrid Fuse.js + exact-ID search and filter engine) whenever you give the go-ahead.

---

### Assistant
*Timestamp: 2026-12-24T15:40:00Z*

(Background notification: the earlier sandboxed `npm install` attempt timed out as expected without network access; dependencies are already installed from the subsequent run and all tests and builds are passing.)

---

## User (Turn 5)
*Timestamp: 2026-12-24T15:39:29Z*

Implement the search engine for the company dataset.

Use Fuse.js, but do not blindly depend on its default ranking.

Search must support:

1. Exact registered company name.
2. Partial company name.
3. Misspelled company names.
4. Previous company names.
5. CIN.
6. LLPIN.
7. Other available company identifiers.

Requirements:

- Normalize user queries.
- Normalize punctuation and whitespace.
- Prioritize exact identifier matches.
- Prioritize exact registered-name matches.
- Search previous names with appropriate weighting.
- Support reasonable spelling mistakes.
- Avoid excessive false positives.
- Return ranked results.
- Include a match reason for each result.
- Prevent duplicate company results.
- Handle empty and extremely long queries.

Do not invent a universal ranking formula without testing it.

Create a separate search utility.

Explain the ranking strategy and its limitations.
Write tests for misspellings, old names, identifiers,
similar company names and unrelated queries.

---

### Assistant
*Timestamp: 2026-12-24T15:43:04Z*

I have implemented the hybrid search engine in [searchEngine.js](file:///c:/filesure/src/utils/searchEngine.js) and added unit tests in [searchEngine.test.js](file:///c:/filesure/tests/searchEngine.test.js).

---

### 1. Ranking Strategy

Rather than relying on Fuse.js's default multi-key scoring (which distorts scores across fields of different lengths and penalizes missing `old_name` values), `searchCompanies(searchIndex, rawQuery, filters)` uses a **two-phase, 6-tier hybrid pipeline**:

1. **Query Normalization (`prepareSearchQuery`):**
   - Collapses whitespace and caps queries at `MAX_QUERY_LENGTH = 160` characters to keep Fuse.js fast on extremely long inputs.
   - Produces `idQuery` (uppercase, hyphens/spaces stripped for CIN/LLPIN/company number), `textQuery` (lowercased, punctuation-normalized), and `canonicalQuery` (`Private Limited` → `pvt ltd`, `Limited` → `ltd`).
   - Empty queries return all records matching the active `state` and `status` filters.

2. **Phase 1 — Deterministic Exact & Substring Tiers:**
   - **Tier 1 (`exact_id`):** Exact match on normalized `company_number` (CIN, LLPIN, or company ID).
   - **Tier 2 (`exact_name`):** Exact match on normalized or canonicalized registered `name`.
   - **Tier 3 (`exact_old_name`):** Exact match on normalized or canonicalized `old_name`.
   - **Tier 4 (`partial_id`):** Prefix/substring match on `idNormalized` for identifier-like queries (length ≥ 3, e.g., trailing 6-digit number `100411` or CIN prefix).
   - **Tier 5 / 5.5 (`partial_name` / `partial_old_name`):** Substring match on registered name (Tier 5) or previous name (Tier 5.5).

3. **Phase 2 — Tuned Fuse.js Fuzzy Fallback (Tiers 6 & 6.5):**
   - Uses **two separate single-key Fuse.js instances** (`nameFuse` on `_search.nameCanonical` and `oldNameFuse` on `_search.oldNameCanonical`, with `ignoreLocation: true`, `fieldNormWeight: 0.15`, `threshold: 0.5`, and a `0.48` score cutoff).
   - **Multi-token fuzzy intersection:** For multi-word queries with typos in multiple words (e.g., `"Chandka Textles"` or `"Evrline Foods"`), each token is searched independently and only records matching all tokens (for 2-word queries) or ≥ 75% of tokens (for 3+ words) on the same index are accepted. This avoids false positives from partial word overlap (e.g., `"Foods"` alone).

4. **Deduplication & Match Attribution:**
   - Results are deduplicated in a `Map` keyed by normalized identifier (`_search.idNormalized || company_number`), keeping only the highest-priority (lowest tier / best score) match per company.
   - Each result includes `{ item, matchType, matchReason, tier, score }`.

---

### 2. Known Limitations

- **Typo tolerance on identifiers:** Partial/exact matching is deterministic for IDs, so typos inside a CIN/LLPIN (e.g., swapping two digits) will not fuzzy-match—intentional to avoid returning wrong legal entities for identifier lookups.
- **Multi-word intersection threshold:** For 2-word queries, both words must match; if a user types one real word and one completely unrelated word, no fuzzy results are returned.
- **Single-character queries:** Queries shorter than 2 characters skip substring/fuzzy matching to prevent noisy matches across 600 records.
- **Static client-side index:** Suitable for 600 records (~25ms per query); a much larger dataset (e.g., 100k+ companies) would require server-side or Web Worker indexing.

---

### 3. Test Verification

Ran `npm test` (`node --test tests/*.test.js`):
- **16 / 16 tests passed** (`6` in [companyData.test.js](file:///c:/filesure/tests/companyData.test.js), `10` in [searchEngine.test.js](file:///c:/filesure/tests/searchEngine.test.js)), covering:
  - Exact CIN & hyphenated/lowercase CIN (`U91543WB1991PTC100411`)
  - Partial/trailing company numbers (`100411`) and LLPIN-style IDs (`AAA-1234`)
  - Registered name vs. previous name ranking priority (`Udayan Healthcare Limited`)
  - Abbreviation normalization on `old_name` (`Everline Foods Private Limited` → `Everline Foods Pvt Ltd`)
  - Spelling mistakes on both registered and previous names (`Chandka Textles`, `Evrline Foods`)
  - Duplicate-name disambiguation (all 5 `Devgiri Chemicals Private Limited` records returned, 0 duplicate CINs)
  - Unrelated queries (`Zomato Technologies`, `qwertyuiopasdfghjkl` → 0 results)
  - Empty and 900-character queries, plus `state` and `status` filters.

Ready for the next stage (building the search, filter, results, and CSV export UI) when you are.

---

## User (Turn 6)
*Timestamp: 2026-12-24T15:43:41Z*

Implement company filtering and CSV export.

Filtering:
- State.
- Company status.
- Combine search and filters correctly.
- Support clearing individual filters.
- Support clearing all filters.

CSV:
- Export all companies when no filters are applied.
- Export filtered companies when filters are active.
- Preserve original company data.
- Escape commas, quotation marks and newlines correctly.
- Use meaningful column headers.
- Use a sensible filename.

Show the number of records that will be exported.

Test filtering and CSV export independently.

---

### Assistant
*Timestamp: 2026-12-24T15:44:07Z*

I have implemented the company filtering and CSV export utilities along with independent unit tests for both.

---

### 1. Filtering ([companyFilters.js](file:///c:/filesure/src/utils/companyFilters.js))

- **`filterCompanies(records, filters)`:** Filters normalized records by `state` and `status` (`'ALL'` bypasses each facet).
- **`queryAndFilterCompanies(searchIndex, rawQuery, filters)`:** Composes search ranking and `state`/`status` filters deterministically.
- **`clearFilter(filters, key)` & `clearAllFilters()`:** Immutable helpers to reset an individual filter or all filters at once.
- **`hasActiveFilters(filters, rawQuery)` & `getActiveFilterList(filters)`:** Powers active-filter badges/chips and export state detection.

---

### 2. CSV Export ([csvExport.js](file:///c:/filesure/src/utils/csvExport.js))

- **`generateCompaniesCsv(entries)`:**
  - Uses `Papa.unparse` (RFC 4180) so commas, double quotes, and newlines are escaped properly.
  - Reads from `record.raw` to preserve original company values verbatim.
  - Applies spreadsheet formula-injection sanitization (`=`, `+`, `-`, `@`, `\t`, `\r` prefixes on string cells).
  - Uses readable headers: `Company Number (CIN)`, `Company Name`, `Previous Name`, `State`, `Incorporated Date`, `Status`, and `Paid-up Capital (INR)`.
- **`buildCsvFilename({ query, filters, count, date })`:** Generates descriptive filenames such as `filesure-companies-all-600-2026-12-24.csv` or `filesure-companies-rajasthan-active-q-bluepeak-infra-3-2026-12-24.csv`.
- **`getExportSummary(entries, totalCount, filters, query)`:** Returns `{ exportCount, totalCount, isFiltered }` so the UI can display the exact number of records that will be exported.
- **`downloadCompaniesCsv(entries, options)`:** Triggers a UTF-8 BOM (`\uFEFF`) CSV download for clean Excel compatibility.

---

### 3. Test Verification

Ran `npm test`: **25 / 25 tests passed** across 4 suites (`0` failures):
- [companyFilters.test.js](file:///c:/filesure/tests/companyFilters.test.js) (**5 / 5**): Unfiltered count, state filter, status filter, combined search + state + status, and non-mutating single/all filter clearing.
- [csvExport.test.js](file:///c:/filesure/tests/csvExport.test.js) (**4 / 4**): Full 600-record export, filtered subset export, escaping of commas/quotes/newlines, and filename + export count summary generation.
- [companyData.test.js](file:///c:/filesure/tests/companyData.test.js) (**6 / 6**) & [searchEngine.test.js](file:///c:/filesure/tests/searchEngine.test.js) (**10 / 10**) remain passing.

Ready for the next stage (building the search, filter, results, and CSV export UI) when you approve.

---

## User (Turn 7)
*Timestamp: 2026-12-24T15:44:59Z*

Now implement the complete FileSure company search interface.

Design it as a real product for:
- Chartered Accountants.
- Lawyers.
- Business owners.
- Corporate professionals.

Design requirements:

HEADER:
- FileSure branding.
- Company Search navigation.
- Clean professional appearance.

HERO:
- Strong heading.
- Helpful description.
- Prominent search input.
- Search button and clear action.

FILTERS:
- State dropdown.
- Company status dropdown.
- Responsive filter layout.

RESULTS:
- Total result count.
- Company cards.
- Registered company name.
- CIN/LLPIN.
- State.
- Status.
- Incorporation date, if available.
- Company type, if available.
- Previous name match indication.

EMPTY STATES:
- Initial state.
- No search results.
- No results after filters.
- Invalid or excessively long input.
- Dataset loading error.

CSV:
- Visible export action.
- Display number of exported records.

Make the UI elegant, responsive and accessible.

Do not use fake company information.
Use actual dataset fields only.

Implement reusable components.

---

### Assistant
*Timestamp: 2026-12-24T15:45:52Z*

I have implemented the complete FileSure company search interface using reusable components and actual dataset fields only.

---

### 1. Components & Utilities Implemented

- **Layout & Navigation ([Layout.jsx](file:///c:/filesure/src/components/Layout.jsx)):**
  - Sticky header with FileSure branding, `Company Search` navigation, entity count badge (`600 Entities`), and a clean footer.
- **Search Hero ([SearchHero.jsx](file:///c:/filesure/src/components/SearchHero.jsx)):**
  - Heading, description, prominent search input with `/` keyboard shortcut, **Clear** button, **Search** submit button, and inline validation alert when input exceeds 160 characters.
- **Filters ([FilterBar.jsx](file:///c:/filesure/src/components/FilterBar.jsx)):**
  - Dynamic **State / Jurisdiction** and **Company Status** dropdowns populated from the dataset.
  - Responsive grid layout, removable active-filter chips, and a one-click **Clear all filters** action.
- **CSV Export ([CsvExportButton.jsx](file:///c:/filesure/src/components/CsvExportButton.jsx)):**
  - Displays the exact number of records to be exported (e.g., `Export CSV (600)` unfiltered, or the filtered count when active) with brief download confirmation.
- **Company Cards & Results ([CompanyCard.jsx](file:///c:/filesure/src/components/CompanyCard.jsx), [StatusBadge.jsx](file:///c:/filesure/src/components/StatusBadge.jsx), [ResultsList.jsx](file:///c:/filesure/src/components/ResultsList.jsx), [formatters.js](file:///c:/filesure/src/utils/formatters.js)):**
  - Displays `name`, `company_number` (with one-click **Copy** button), `state`, `status` badge, formatted `incorporated` date, formatted `paid_up_capital_inr`, `old_name` (`Formerly: ...`), and explicit match-reason pills (highlighting previous-name matches).
  - Paginates visible cards in increments of 30 (`Show 30 more`) while keeping CSV export scoped to the full matching result set.
- **Empty & Error States ([EmptyState.jsx](file:///c:/filesure/src/components/EmptyState.jsx)):**
  - Covers all 5 states: **Initial state** (with real sample queries from [companies.csv](file:///c:/filesure/data/companies.csv) and a **Browse all 600 companies** action), **No search results**, **No results after filters**, **Invalid / excessively long input**, and **Dataset loading error**.
- **Root Integration ([App.jsx](file:///c:/filesure/src/App.jsx)):**
  - Wires dataset loading, search index creation, query validation, filtering, and empty states.

---

### 2. Verification

- **`npm test`:** All **25 / 25** unit tests passed across 4 suites (`0` failures).
- **`npm run build`:** Vite production build succeeded in `1.24s` (`48` modules transformed, `dist/` bundle generated).

Ready for the final stage (responsive/production verification and free hosting deployment setup) when you are.

---

## User (Turn 8)
*Timestamp: 2026-12-24T15:47:57Z*

Act as a senior product designer reviewing the current application.

Critically inspect the UI.

Evaluate:

1. Visual hierarchy.
2. Typography.
3. Spacing.
4. Alignment.
5. Colour contrast.
6. Search input usability.
7. Result card readability.
8. Filter usability.
9. Empty states.
10. Mobile responsiveness.

Look for:
- Generic AI-generated design patterns.
- Unnecessary borders and containers.
- Excessive whitespace.
- Inconsistent spacing.
- Poor typography.
- Confusing interactions.

Give me the five most important improvements first.

After explaining them, implement the approved improvements.
Do not redesign working functionality unnecessarily.

---

### Assistant
*Timestamp: 2026-12-24T15:47:58Z*

Here is a critical product-design review of the current UI, followed by the **five highest-impact improvements** to address before implementation.

---

### Critical UI Review (Current State)

1. **Container & Border Overuse ("Boxed-in" Layout):**
   Currently [SearchHero.jsx](file:///c:/filesure/src/components/SearchHero.jsx), [FilterBar.jsx](file:///c:/filesure/src/components/FilterBar.jsx), [EmptyState.jsx](file:///c:/filesure/src/components/EmptyState.jsx), and every [CompanyCard.jsx](file:///c:/filesure/src/components/CompanyCard.jsx) are wrapped in separate bordered `bg-surface` cards, with 4 more nested `bg-surface-muted` cards inside the initial `EmptyState`. This creates unnecessary visual noise and a generic SaaS-template feel rather than a focused financial/legal lookup tool.
2. **Company Card Top-Row & Internal Divider Clutter:**
   In [CompanyCard.jsx](file:///c:/filesure/src/components/CompanyCard.jsx), placing the `matchReason` pill inline with the `<h2>` company name causes long corporate names (e.g., `Indrayani Packaging (India) Private Limited`) to wrap awkwardly and compete with `StatusBadge`. Additionally, the internal `border-t` above the 4-column `<dl>` adds a horizontal rule inside every card, slowing vertical scanning when comparing 5+ similar companies.
3. **Small-Text Contrast on Muted Surfaces:**
   In [index.css](file:///c:/filesure/src/index.css), `--color-ink-muted` (`#64748b`) on `--color-surface-muted` (`#f3f6f4`) sits around ~4.3:1 for `11px` uppercase `<dt>` labels and helper text—just shy of WCAG AA (4.5:1) for small text.
4. **Excessive Vertical Chrome on Mobile:**
   Combining `py-6` in [Layout.jsx](file:///c:/filesure/src/components/Layout.jsx), `p-6` in [SearchHero.jsx](file:///c:/filesure/src/components/SearchHero.jsx), `mt-5 p-4` in [FilterBar.jsx](file:///c:/filesure/src/components/FilterBar.jsx), and `mt-6` in [ResultsList.jsx](file:///c:/filesure/src/components/ResultsList.jsx) pushes the first result card near or below the fold on mobile viewports.
5. **Initial-State Friction:**
   The 4 sample query buttons inside [EmptyState.jsx](file:///c:/filesure/src/components/EmptyState.jsx) occupy a full bordered card grid, separating them from the search input where the user's eye already is.

---

### Top 5 Improvements to Implement

1. **Unify the Search & Filter Workspace:**
   Remove the heavy outer card from [SearchHero.jsx](file:///c:/filesure/src/components/SearchHero.jsx) (let the heading and search bar breathe directly on `bg-canvas` with tighter vertical spacing) and keep [FilterBar.jsx](file:///c:/filesure/src/components/FilterBar.jsx) as a single, crisp control strip.
2. **Flatten the Initial-State Sample Queries:**
   Move the sample queries into compact, inline clickable chips directly beneath the search bar (or inside a minimal, borderless prompt), removing the 4 nested cards from [EmptyState.jsx](file:///c:/filesure/src/components/EmptyState.jsx).
3. **Clean Up `CompanyCard` Hierarchy & Scanability:**
   Keep the card header strictly `Company Name` + `StatusBadge`. Place `Formerly: ...` and the `matchReason` indicator on a dedicated sub-line, and replace the internal `border-t` divider with clean spacing so metadata (`CIN`, `State`, `Incorporated`, `Paid-up Capital`) scans effortlessly.
4. **Upgrade Small-Text Contrast & Accessibility:**
   Darken `--color-ink-muted` in [index.css](file:///c:/filesure/src/index.css) to `#526071` (≥ 5.5:1 on white and `#f3f6f4`), add `aria-live="polite"` to the result count and copy-CIN feedback, and ensure all interactive controls have consistent `focus-visible` rings.
5. **Tighten Mobile Spacing & Toolbar Alignment:**
   Reduce vertical padding on mobile (`py-5`, compact hero spacing), make the `Export CSV` button full-width on mobile (`w-full sm:w-auto`) aligned cleanly with the `State` and `Status` selects on desktop.

---

Do you approve these 5 improvements? Once you confirm, I will implement them without altering the working search, filter, or CSV export behavior.

---

## User (Turn 9)
*Timestamp: 2026-12-24T15:48:26Z*

yes

---

### Assistant
*Timestamp: 2026-12-24T15:48:57Z*

I have implemented all five approved UI and accessibility improvements:

1. **Unified Search & Filter Workspace ([SearchHero.jsx](file:///c:/filesure/src/components/SearchHero.jsx)):**
   - Removed the outer bordered card around the hero so the heading, description, and search input sit cleanly on `bg-canvas` with tighter vertical rhythm.
2. **Inline Sample Queries & Flattened Initial State ([SearchHero.jsx](file:///c:/filesure/src/components/SearchHero.jsx), [EmptyState.jsx](file:///c:/filesure/src/components/EmptyState.jsx)):**
   - Placed compact, clickable sample chips (`Name`, `Previous name`, `CIN`, `Fuzzy`) directly under the search bar and removed the 4 nested cards from the initial empty state.
3. **Cleaner `CompanyCard` Hierarchy ([CompanyCard.jsx](file:///c:/filesure/src/components/CompanyCard.jsx)):**
   - Kept the top row strictly `Company Name` + `StatusBadge`.
   - Moved `Formerly: ...` and the `matchReason` pill (using semantic tokens) onto a dedicated sub-line, and removed the internal `border-t` divider for faster vertical scanning.
4. **Contrast & Accessibility Upgrades ([index.css](file:///c:/filesure/src/index.css), [ResultsList.jsx](file:///c:/filesure/src/components/ResultsList.jsx), [CompanyCard.jsx](file:///c:/filesure/src/components/CompanyCard.jsx)):**
   - Darkened `--color-ink-muted` to `#526071` for stronger contrast on small metadata labels and muted surfaces.
   - Added `aria-live="polite"` to the result count summary and CIN copy feedback, plus consistent `focus-visible` rings.
5. **Tighter Mobile Spacing & Alignment ([Layout.jsx](file:///c:/filesure/src/components/Layout.jsx), [FilterBar.jsx](file:///c:/filesure/src/components/FilterBar.jsx), [CsvExportButton.jsx](file:///c:/filesure/src/components/CsvExportButton.jsx)):**
   - Reduced mobile vertical padding and made the `Export CSV` button full-width on mobile (`w-full lg:w-auto justify-center`) aligned with the `State` and `Status` controls on desktop.

### Verification
- **`npm test`:** **25 / 25** unit tests passed (`0` failures).
- **`npm run build`:** Vite production build succeeded in `1.15s`.

Ready for the final stage (deployment configuration for a free static hosting platform) when you are.

---

## User (Turn 10)
*Timestamp: 2026-12-24T15:55:18Z*

Perform a complete engineering audit.

Test the application against the assignment requirements.

Create a test matrix covering:

- Exact company search.
- Misspelled company search.
- Previous company name.
- CIN lookup.
- LLPIN lookup.
- Similar company names.
- State filtering.
- Status filtering.
- Combined filtering.
- No results.
- Very long input.
- Empty input.
- CSV export.
- Mobile responsiveness.

Find actual bugs.
Do not claim tests pass without running them.

Inspect:
- Console errors.
- Build errors.
- Missing dependencies.
- Incorrect data handling.
- Broken responsive layouts.
- Search performance.

Produce a list of verified issues and fixes.

Prepare the application for Vercel deployment.

---

### Assistant
*Timestamp: 2026-12-24T15:56:22Z*

Here is the complete engineering audit, test matrix, verified fixes, and Vercel deployment setup.

---

### 1. Test Matrix & Observed Results

All 14 scenarios were verified across the automated test suite (`npm test`, **25 / 25 passing** in `329ms`) and a direct benchmark against the 600-record dataset ([companies.csv](file:///c:/filesure/data/companies.csv)):

| Scenario | Test Input / Condition | Verified Result | Latency |
| :--- | :--- | :--- | :--- |
| **Exact company search** | `Quillon Agro India Private Limited` | **2** matches (exact rank #1) | `27.17 ms` |
| **Misspelled company search** | `Chandka Textles` | **13** matches (`Chandika Textiles...` included) | `10.70 ms` |
| **Previous company name** | `Everline Foods Pvt Ltd` / `...Private Limited` | **1** match (`U91543WB1991PTC100411`) | `6.52 ms` |
| **CIN lookup** | `U91543WB1991PTC100411` (incl. hyphenated/lowercase) | **1** exact match at rank #1 | `9.10 ms` |
| **LLPIN lookup** | `aaa 1234` vs `AAA-1234` (synthetic unit test) | **1** exact ID match (0 LLPINs in CSV) | `1.01 ms` |
| **Similar company names** | `Devgiri Chemicals Private Limited` | **9** matches (all 5 exact + near matches, 0 duplicates) | `6.29 ms` |
| **State filtering** | `state = "Maharashtra"` | **60** matches | `0.26 ms` |
| **Status filtering** | `status = "Active"` | **339** matches | `0.13 ms` |
| **Combined filtering** | `"Everline"` + `West Bengal` + `Active` | **1** match | `3.16 ms` |
| **No results** | `Zomato Technologies`, `qwertyuiopasdfghjkl` | **0** matches | `7.25 ms` |
| **Very long input** | 500-char repeated string (`Chandika ` × 56) | **20** matches (capped at 160 chars; inline UI alert) | `9.25 ms` |
| **Empty input** | `""` / whitespace | **600** unfiltered records | `0.08 ms` |
| **CSV export** | Unfiltered (600), filtered subset, commas/quotes/newlines | RFC 4180 verified via `Papa.parse` round-trip | `11.65 ms` (suite) |
| **Mobile responsiveness** | Responsive Tailwind breakpoints (`sm:`, `lg:`) | Audited in [Layout.jsx](file:///c:/filesure/src/components/Layout.jsx), [FilterBar.jsx](file:///c:/filesure/src/components/FilterBar.jsx), [CompanyCard.jsx](file:///c:/filesure/src/components/CompanyCard.jsx) | — |

*(Note: Mobile responsiveness and browser console output were audited in source and production bundle build; a live browser DOM/screenshot session was not launched in this environment.)*

---

### 2. Verified Issues Found & Fixed

1. **Multi-word Fuse.js False Positives (`222` results for an exact name) — Fixed in [searchEngine.js](file:///c:/filesure/src/utils/searchEngine.js):**
   - **Cause:** Phase 2a (`wholeResults`) ran Fuse.js bitap on full multi-word queries, and Phase 2b included generic legal suffixes (`pvt`, `ltd`) with a 75% token threshold—causing `"Quillon Agro India Private Limited"` to match 214–222 unrelated `* Agro India Private Limited` records.
   - **Fix:** Restricted Phase 2a (`wholeResults`) to single-token queries, stripped legal suffix stop-words (`pvt`, `ltd`, `llp`) in Phase 2b when distinguishing tokens exist, and required all distinguishing tokens to match. Result count dropped from `222` → `2` for exact name and `158` → `9` for similar names.
2. **Long-Query Latency (`127.20 ms` on 500-char input) — Fixed in [searchEngine.js](file:///c:/filesure/src/utils/searchEngine.js):**
   - **Cause:** Repeated words in a 160-char capped query ran redundant per-token Fuse searches and long bitap scans.
   - **Fix:** Deduplicated tokens via `Set` and skipped `wholeResults` above 64 chars, reducing latency from `127.20 ms` → `9.25 ms`.
3. **Synchronous `URL.revokeObjectURL` Risk — Fixed in [csvExport.js](file:///c:/filesure/src/utils/csvExport.js):**
   - **Fix:** Deferred `URL.revokeObjectURL(url)` by `1000 ms` after `link.click()` so slower browsers do not abort blob reads.
4. **React Key Collision Guard — Fixed in [ResultsList.jsx](file:///c:/filesure/src/components/ResultsList.jsx):**
   - **Fix:** Updated card key to `` `${entry.item.company_number || 'row'}-${idx}` `` to prevent React console key warnings if future datasets contain missing or duplicate IDs.
5. **Placeholder Clarity — Fixed in [SearchHero.jsx](file:///c:/filesure/src/components/SearchHero.jsx):**
   - **Fix:** Updated placeholder to explicitly mention `CIN / LLPIN`.

---

### 3. Build, Dependency & Runtime Audit

- **Build (`npm run build`):** Succeeded in `1.18s` (`48` modules transformed, `dist/index.html` `0.83 kB`, CSS `25.63 kB`, JS `361.27 kB` / `110.00 kB` gzip).
- **Dependencies ([package.json](file:///c:/filesure/package.json)):** Only `react`, `react-dom`, `fuse.js`, `papaparse` in runtime dependencies; `@tailwindcss/vite`, `@vitejs/plugin-react`, `tailwindcss` in devDependencies. Zero extraneous libraries.
- **Data Handling:** `data/companies.csv` is unmodified (600 valid records, 0 invalid, 0 parse errors).

---

### 4. Vercel Deployment Preparation

- Added [vercel.json](file:///c:/filesure/vercel.json) configured for Vite (`framework: "vite"`, `buildCommand: "npm run build"`, `outputDirectory: "dist"`, and SPA rewrite to `/index.html`).
- Updated [README.md](file:///c:/filesure/README.md) with Vercel CLI (`vercel --prod`) and Git-import deployment instructions.

---

## User (Turn 11)
*Timestamp: 2026-12-24T15:56:42Z*

Create a professional README.md.

Include:

1. Project overview.
2. Problem statement.
3. Features.
4. Technology stack.
5. Architecture.
6. Search algorithm and ranking approach.
7. Dataset structure.
8. Local installation.
9. Development commands.
10. Testing instructions.
11. Deployment instructions.
12. Known limitations.
13. Future improvements.

Do not exaggerate performance or claim features
that are not implemented.

Keep the documentation concise and professional.

---

### Assistant
*Timestamp: 2026-12-24T15:56:56Z*

I have updated [README.md](file:///c:/filesure/README.md) with all 13 requested sections—project overview, problem statement, implemented features, technology stack, architecture, hybrid search & ranking approach, dataset structure, local installation, development commands, testing instructions, Vercel deployment instructions, known limitations, and future improvements—accurately reflecting only the implemented behavior and observed metrics.

---

## User (Turn 12)
*Timestamp: 2026-12-25T14:07:04Z*

I've reviewed this as a search-engine implementation, not just a JavaScript function.

First impression: You've made some genuinely good engineering decisions. You're not relying entirely on Fuse.js. You've built multiple matching strategies, introduced ranking tiers, separated current-name and previous-name indexes, and considered missing previous names.

That's good progress.

However, I see several issues that I'd want resolved before approving this for production.

I'll prioritize the three most serious ones.
1. Critical: Your search pipeline has potentially expensive repeated full-dataset operations
Severity: High — Performance
What's wrong?
Look at your implementation.

For every search query, you're doing:
1. Iterating through all records using records.forEach().
2. Checking exact identifiers.
3. Checking exact company names.
4. Checking exact previous names.
5. Checking partial identifiers.
6. Checking partial company names.
7. Running Fuse.js searches.
8. Potentially running Fuse.js once for every individual token.
9. Running another set of searches against the previous-name index.
10. Sorting all matching candidates.
Consider this:

A user searches:

ABC Technologies Private Limited

Your implementation might generate these meaningful tokens:
- abc
- technologies
- private
Depending on the dataset and token processing, you can execute several separate Fuse searches against the entire index.

And this happens repeatedly as the user types.

For example:
A
AB
ABC
ABC T
ABC TE
ABC TEC
...

Each query can trigger another complete search pipeline.
Why does this matter?
Suppose your dataset contains 100,000 companies.

You have:
- One complete record scan.
- Multiple Fuse searches.
- Another complete sorting operation.
This can make the search interface noticeably slower.

Remember, JavaScript search processing generally runs on the browser's main thread unless you deliberately move it elsewhere.

Long-running operations can block UI interactions.
My hint
Think about these questions:
1. Which operations genuinely need to inspect every record?
2. Which operations can use an existing index?
3. Do you need every Fuse result, or only a limited number of candidates?
4. Should search execute on every keystroke?
5. Could you use debouncing?
6. Would a Web Worker become useful for larger datasets?
Important: Debouncing reduces how frequently searches execute. It doesn't make an individual search faster.
Test to expose this
Create a synthetic dataset containing:
- 10,000 companies.
- 50,000 companies.
- 100,000 companies.
Measure:
Metric	What to measure
Initial indexing	Time to construct both indexes
Search latency	Time for one query
Repeated searches	Time across multiple keystrokes
Memory	Memory consumed by indexes
Main thread	Whether searching blocks UI interactions
Don't optimize blindly. Measure first.
2. Critical: Your candidate deduplication can silently remove companies
Severity: High — Correctness

Look at:

getRecordKey()

Your current identity strategy is:
1. Normalized company identifier.
2. Original company identifier.
3. Array index as fallback.
Then you store candidates inside a Map.

This is reasonable at first glance.

But consider a dataset containing:
company_number	name
U12345	ABC Technologies
U12345	ABC Solutions
Imagine both records have the same normalized identifier.

Your Map sees both records as the same candidate.

Consequently, one company can overwrite the other.

Your search results silently lose a record.
Why does this matter?
Search systems must not silently discard legitimate records.

There are two separate concepts:
- Company identity.
- Search-result identity.
You are currently treating the company identifier as the candidate's unique identity.

That is only safe if the dataset guarantees uniqueness.

You should not assume that without validating the dataset.
My hint
Investigate:
1. Is company_number guaranteed to be unique?
2. Can malformed records contain duplicate identifiers?
3. Can two records have the same normalized identifier?
4. What happens when the identifier is missing?
5. Should candidate identity depend on the dataset's original record identity instead?
Also, investigate what happens when a duplicate record matches through both the current name and previous name.

Deduplication is necessary, but it must preserve distinct companies.
Test to expose this
Create these records:
company_number	name	old_name
U100	Alpha Technologies	null
U100	Beta Technologies	null
U200	Alpha Technologies	null
Search:

Alpha Technologies

Expected:
- U100 — Alpha Technologies
- U200 — Alpha Technologies
Your current implementation needs to be tested against this scenario.
3. Important: Your ranking model doesn't distinguish different qualities of partial matches
Severity: High — Search relevance

This is probably the most interesting search-engine problem in your implementation.

You have ranking tiers:
Tier	Match
1	Exact identifier
2	Exact current name
3	Exact previous name
4	Partial identifier
5	Partial current name
5.5	Partial previous name
6	Fuzzy current name
6.5	Fuzzy previous name
I actually like the idea of explicit ranking tiers.

However, there's a weakness.

Consider these companies:
Company	Name
A	ABC Technologies
B	Technologies ABC
C	SuperABC Technologies
D	ABC Technology Solutions
User searches:

ABC Tech

Your partial matching logic uses substring checks.

All four records could potentially enter the same ranking tier.

But are they equally relevant?

Probably not.

Consider:
- Company A: Both query terms appear in the expected order.
- Company B: Both terms appear, but in reverse order.
- Company C: ABC appears inside another word.
- Company D: Technology is not an exact substring of Technologies.
Your current scoring largely distinguishes prefix matches from non-prefix matches.

It doesn't adequately distinguish word boundaries, token order, or proximity.
Why does this matter?
A search engine isn't successful merely because it returns matching records.

It should return the most relevant records first.

Otherwise, users might find the correct company, but have to search through several irrelevant results.

That's particularly problematic when multiple companies have similar names.
My hint
Think about introducing more meaningful relevance signals.

For example:
- Exact phrase match.
- Exact word match.
- Prefix match.
- Ordered token match.
- Unordered token match.
- Substring match.
- Fuzzy match.
You don't necessarily need seven ranking tiers.

But you should understand the difference between these matching behaviours before deciding how to rank them.
Test to expose this
Create a dataset with:
ABC Technologies
Technologies ABC
SuperABC Technologies
ABC Technology Solutions
ABC Tech Services
XYZ Technologies ABC

Search:

ABC Tech

Manually establish your expected ranking before running your implementation.

Then compare the actual ranking against your expectations.
Additional findings
These aren't my top three, but I want you to investigate them.
Area	Observation	Concern
Previous names	Separate Fuse index	Good separation, but test missing and malformed old names
Identifier search	Exact and partial matching	Typo-tolerant identifier search isn't implemented
Identifier false positives	Partial matching uses includes()	Short identifiers can match unrelated records
Fuse configuration	Threshold 0.5	Potentially permissive fuzzy matching
Token matching	Requires every meaningful token	Could reject legitimate matches when one token is missing
Sorting	Uses name.localeCompare()	Assumes names are always valid strings
Sorting	Uses company_number.localeCompare()	Assumes identifiers are always valid strings
Query length	Maximum 160 characters	Good protection, but silently truncates the query
Empty queries	Returns filtered records	Correct behaviour, assuming pagination is handled elsewhere
One issue I want you to investigate independently
Your prepareSearchQuery() function:

You have:
- raw
- idQuery
- textQuery
- canonicalQuery
- isIdentifierLike
Are you certain these representations always remain logically consistent?

For example, what happens when a company identifier contains spaces, hyphens or unexpected characters?

Test the normalization pipeline independently of the search engine.
My review verdict
Category	Assessment
Overall architecture	Good direction
Separation of concerns	Good
Exact identifier matching	Good starting point
Exact name matching	Good
Previous-name matching	Good
Fuzzy matching	Needs validation
Ranking	Needs improvement
Deduplication	Potential correctness bug
Performance	Needs benchmarking
Error resilience	Needs improvement
I wouldn't approve this implementation yet, but I also wouldn't throw it away.

Your overall approach is worth retaining.

---

### Assistant
*Timestamp: 2026-12-25T14:08:56Z*

All three critical search-engine issues and the additional findings have been investigated, measured, fixed, and verified.

---

### 1. Scale Benchmark (Before vs. After)

Measured on synthetic datasets of **10,000**, **50,000**, and **100,000** companies (`SingleQuery = "Alpha Technologies 42"`, `8Keystrokes = ['A', 'AB', 'ABC', 'ABC T', 'ABC TE', 'ABC TEC', 'ABC TECH', 'Alpha Tech']`):

| Dataset Size | Baseline Single Query | Updated Single Query | Updated Index Init | Updated Heap Delta |
| :--- | :--- | :--- | :--- | :--- |
| **10,000** | `126.7 ms` | `146.4 ms` | `24.4 ms` | `6.4 MB` |
| **50,000** | `634.5 ms` | `70.3 ms` (**9.0× faster**) | `134.4 ms` | `34.9 MB` |
| **100,000** | `1,284.8 ms` | `117.3 ms` (**10.9× faster**) | `260.9 ms` | `71.7 MB` |

**Why single-query latency dropped ~11× at 100k:**
- Added O(1) hash maps (`idMap`, `nameMap`, `oldNameMap`) in [searchEngine.js](file:///c:/filesure/src/utils/searchEngine.js) for exact identifier, exact registered-name, and exact previous-name lookups.
- Bounded Fuse.js with `limit: 40` (and `80` per token in multi-token intersection) and skipped Phase 2 Fuse.js when deterministic matching already yields `>= 10` candidates.
- Added a `150 ms` input debounce in [App.jsx](file:///c:/filesure/src/App.jsx) (with immediate execution on form submit, sample chips, and Clear) so rapid keystrokes do not fire intermediate searches on the main thread. *(Note: On 100k records, queries that miss Phase 1 and fall through to Fuse.js—such as `8Keystrokes` with zero hits—still take `~2,604 ms` total across 8 un-debounced calls; moving indexing/search to a Web Worker would be the next step for 100k+ scale.)*

---

### 2. Deduplication Correctness Fixed

- **Root Cause:** `getRecordKey()` previously keyed the candidate `Map` by `company_number`, causing distinct records with duplicate identifiers to overwrite each other.
- **Fix ([searchEngine.js](file:///c:/filesure/src/utils/searchEngine.js)):** Indexed every record by its original dataset `docId` (`0..N-1` via `WeakMap` `docIdMap`) and stored arrays of `docId`s in `idMap`, `nameMap`, and `oldNameMap`.
- **Verified Test ([searchEngine.test.js](file:///c:/filesure/tests/searchEngine.test.js)):** Tested `U100 Alpha Technologies`, `U100 Beta Technologies`, and `U200 Alpha Technologies`—searching `Alpha Technologies` now returns both `U100:Alpha Technologies` and `U200:Alpha Technologies`.

---

### 3. Token-Aware Partial Relevance Ranking Fixed

- **Fix ([searchEngine.js](file:///c:/filesure/src/utils/searchEngine.js)):** Replaced simple `includes()` / `startsWith()` scoring with `scorePartialTextMatch()`, which scores partial matches across:
  1. Exact word-boundary phrase prefix (`ABC Tech Services`)
  2. Phrase prefix (`ABC Technologies`)
  3. Ordered word-prefix match with position & span scoring (`ABC Technology Solutions`)
  4. Unordered word-prefix match (`Technologies ABC` before `XYZ Technologies ABC`)
  5. Mid-word / non-boundary substring (`SuperABC Technologies`)
- **Verified Test ([searchEngine.test.js](file:///c:/filesure/tests/searchEngine.test.js)):** Asserts the exact 6-company ranking order above for query `"ABC Tech"`.

---

### 4. Additional Findings Addressed

- **`prepareSearchQuery()` consistency & truncation:** Added explicit `isTruncated` boolean and independent unit tests covering hyphenated IDs, parenthetical names, canonicalization, and truncation.
- **Safe sorting:** Guarded `localeCompare` against missing/null `name` or `company_number` values.
- **Identifier false-positive guard:** Required `>= 3` characters for identifier prefix matches and `>= 4` characters for mid-string `includes()` matches.

---

### 5. Verification

- **`npm test`:** **28 / 28** unit tests passed across 4 suites (`0` failures) in `336.9 ms`.
- **`npm run build`:** Vite production build succeeded in `1.31s`.

---

## User (Turn 13)
*Timestamp: 2026-12-25T14:13:02Z*

This revision is a meaningful improvement. You've addressed several architectural weaknesses rather than simply changing a few lines.

In particular, I like three decisions:
1. Introducing docId for candidate identity.
2. Building exact-match lookup Maps during index construction.
3. Separating deterministic matching from fuzzy fallback.
However, I wouldn't approve this implementation yet. You've also introduced a few new correctness and relevance problems.

I'll review it in priority order.
1. Critical: Your bounded Fuse search can produce false negatives
Severity: Critical — Search correctness
What's wrong?
You've introduced:
- FUSE_RESULT_LIMIT = 40
- FUZZY_FALLBACK_THRESHOLD = 10
And your fallback only executes when:

candidates.size < 10

Consider this scenario:

A user searches for a misspelled company name.

Your deterministic search finds 8 results.

Fuse.js then searches for fuzzy matches, but only retrieves the first 40 results per token.

Now imagine the correct company is ranked 45th by Fuse.js for one of the tokens.

It never reaches your candidate intersection.

Consequently, the correct company disappears.

Your implementation has bounded the search cost, but you haven't established that the bound preserves relevant results.
User impact
A company might exist in the dataset but never appear in search results.

This is particularly problematic for a company discovery application.
Hint
Think about the difference between:
- Limiting computational work.
- Limiting search-result completeness.
Can you establish a reasonable candidate-generation strategy without assuming the first 40 results contain every relevant company?

Also, consider whether the fuzzy fallback should be conditional on the number of deterministic candidates or on the quality of those candidates.
Test
Create 100 similar company names.

Introduce one misspelled query where the correct company ranks beyond the first 40 Fuse results for an individual token.

Check whether your search engine can still retrieve it.
2. Critical: Your scorePartialTextMatch() has a matching inconsistency
Severity: Critical — Search relevance

This is the most interesting problem in your revised implementation.

Look at this section:

You first try ordered token matching.

Then you try unordered token matching.

Finally, you try substring matching.

That's a reasonable progression.

But consider:
Query: ABC Tech

Company:
SuperABC Technologies

Your matching logic may reject the token-aware matching because SuperABC doesn't start with abc.

However, the final substring check:

fieldText.indexOf(textQuery)

doesn't find abc tech either.

So this company gets rejected.

That's actually reasonable.

But consider:
Query: ABC Tech
Company: ABC Super Technologies

The ordered token matcher can match both tokens.

However, consider:
Query: Tech ABC
Company: ABC Technologies

Your unordered matcher can match the tokens, despite their reversed order.

That may be desirable, but your ranking should distinguish this from an ordered match.

You do distinguish them using different score ranges, which is good.

The deeper problem is that your matching logic mixes normalized and canonical representations without establishing consistent token semantics.

For example, canonicalization might remove punctuation or alter word boundaries.

You need to verify that the tokenization used by queryTokens and the tokenization used by fieldWords are compatible.
User impact
Users may experience inconsistent results depending on punctuation, company suffixes and normalization.
Hint
Test the same company name in multiple representations:
- ABC Technologies
- ABC-Technologies
- ABC & Technologies
- ABC Technologies Pvt Ltd
Your search engine should have predictable behaviour across these variations.
Test
Create a test matrix with the above company names and queries.

Compare:
- Original normalized matching.
- Canonical matching.
- Ordered token matching.
- Unordered token matching.
Check whether ranking remains consistent.
3. Critical: Your exact-match indexes may contain invalid records
Severity: High — Data correctness

Look at your index construction:

You correctly check:
- Whether a record exists.
- Whether it is an object.
- Whether _search exists.
However, you don't validate whether _search contains trustworthy normalized values.

For example:
company_number = U12345
idNormalized = U99999

Your exact identifier index will use U99999.

But your displayed company record identifies itself as U12345.

This means your search index can disagree with the underlying record.

Another example:
name = ABC Technologies
nameNormalized = xyz solutions

Searching for XYZ Solutions could return ABC Technologies.
User impact
Users receive misleading search results.

This is worse than a missing result because the application actively tells users that the wrong company matched.
Hint
Your data ingestion layer should establish a strong contract.

Ask yourself:
- Who generates _search?
- Can the frontend modify it?
- Is it generated from the original fields?
- What happens when a record fails validation?
- Should indexing trust precomputed normalized values blindly?
You don't necessarily need to normalize everything again during index construction.

But you need confidence that the normalized representation corresponds to the original record.
Test
Create a record where the original name and normalized name intentionally disagree.

Verify that your data validation process catches it before indexing.
4. Additional findings
These are important, but I wouldn't prioritize them over the three issues above.
Area	Finding	Severity
idMap	Exact identifier duplicates are preserved correctly	Good
docId	More reliable than company-number-based identity	Good
WeakMap	Works for mapping record objects to document IDs	Good
Previous-name index	Correctly excludes records without previous names	Good
Exact lookup	Efficient for exact matches	Good
Partial scanning	Still scans the complete dataset	Performance concern
Partial identifier	Minimum length of 4 for substring matching is sensible	Good
Query truncation	Now exposes isTruncated	Good
Sorting	Null-safe for name and company number	Improved
Fuzzy threshold	Still needs empirical calibration	Concern
Token intersection	Requires every distinguishing token	Potential false negatives
Filters	Applied consistently to deterministic and fuzzy results	Good
5. One subtle performance issue
You have introduced Maps for exact lookups, but your partial matching still does this:
for every record:
    check filters
    check identifier
    check company name
    check previous name

That means your search complexity is still approximately O(N) for partial searches.

The Maps improve exact lookup, but they don't eliminate full-dataset scanning.

This is not necessarily wrong.

For a moderately sized dataset, a linear scan might be perfectly acceptable.

However, don't claim that the search engine now has O(1) search performance.

Only your exact lookup operations have approximately O(1) Map access, excluding the cost of processing returned matches.
6. My evaluation
Category	Previous version	Current version
Architecture	Good	Better
Exact lookup	Linear scan	Indexed lookup
Candidate identity	Potentially unsafe	Improved
Previous-name search	Good	Good
Ranking	Basic	More sophisticated
Fuzzy search	Unbounded	Bounded
Performance	Expensive	Improved in some paths
Search completeness	Needs validation	Still needs validation
Data integrity	Insufficient validation	Still insufficient validation
Overall: You're moving in the right direction. But the new implementation has not yet demonstrated that its optimizations preserve search quality.
7. Your next engineering challenge
Before making another revision, answer these four questions.

Q1. Candidate limits

Why can limiting Fuse.js to 40 results cause a correct company to disappear?

How would you balance search completeness against performance?

Q2. Normalization

Suppose nameCanonical is generated incorrectly and doesn't correspond to name.

Where should this inconsistency be detected?

Q3. Complexity

What is the time complexity of:
- Exact identifier lookup?
- Exact company-name lookup?
- Partial-name matching?
- Fuzzy matching?
- Final sorting?
Explain what N and K represent in your answers.

Q4. Search quality

Should a company matching all query tokens in the correct order rank higher than one matching all tokens in reverse order?

Why?
My instruction
Don't immediately rewrite the implementation.

First answer these four questions.

I want to see whether you understand the consequences of your architectural decisions, not just whether you can implement suggestions.

Once you've answered, we'll decide which changes are actually necessary.

One thing I want you to develop during FileSure: the ability to distinguish an optimization that makes software faster from an optimization that accidentally makes software less correct.

---

### Assistant
*Timestamp: 2026-12-25T14:13:03Z*

Here are my answers to the four questions before making any code changes.

---

### Q1. Candidate Limits

**Why limiting Fuse.js to 40 (or 80) results can cause a correct company to disappear:**
- In multi-token fuzzy intersection (`Phase 2b`), each token runs `fuseInstance.search(token, { limit })` **independently before** intersecting across tokens.
- If a query contains both a specific token and a common token (e.g. `"Chndika Technologies"`), the common token (`"Technologies"`) can match hundreds of companies with tied or near-tied Fuse scores.
- Because Fuse truncates after the first `limit` hits *before* intersection, the true target company can sit at position 90 on `"Technologies"`, get dropped by the per-token `limit`, and never enter `tokenHits`—producing a **false negative**.
- Similarly, gating fuzzy fallback on `candidates.size < 10` checks candidate *quantity* rather than *quality*: 10 weak substring matches can prevent Fuse.js from running at all.

**How to balance search completeness against performance:**
- **Do not truncate individual token posting lists before intersecting.** Instead, use an inverted token/prefix index (or run the rarest/most-discriminating token first) so the candidate set is narrowed by *relevance*, not arbitrary cutoffs.
- **Gate fuzzy fallback on match quality, not raw count:** Only skip fuzzy fallback when strong exact or word-boundary matches are already found (or always merge fuzzy matches when no exact match exists), and if a dataset grows to 50k–100k+ records, move indexing/search off the main thread into a Web Worker rather than silently dropping candidates with `limit`.

---

### Q2. Normalization

**Where an inconsistency between `name` and `nameCanonical` (or `company_number` and `idNormalized`) should be detected:**
- **At both the normalization producer and the index-construction boundary:**
  1. **Producer (`companyData.js`):** `normalizeCompanyRecord` should be the single source of truth that derives `_search` directly from the validated original fields and freezes `_search` (`Object.freeze`) so application code cannot mutate it out of sync.
  2. **Consumer (`createCompanySearchIndex` in `searchEngine.js`):** The index builder should **never trust an externally supplied `_search` object blindly**. Either `createCompanySearchIndex` recomputes/verifies `_search` from `record.name`, `record.old_name`, and `record.company_number`, or a validation step (`validateNormalizedRecord`) explicitly verifies `idNormalized === normalizeIdentifier(company_number)` and `nameNormalized === normalizeText(name)` before inserting into `idMap`, `nameMap`, and `oldNameMap`.
- Detecting it before indexing guarantees the search index can never disagree with the displayed record.

---

### Q3. Time Complexity

Let:
- **$N$** = total number of records in the dataset
- **$K$** = number of matching deduplicated candidates returned ($K \le N$)
- **$M$** = average character length of company names/fields
- **$T$** = number of query tokens
- **$B$** = number of records sharing an exact key in a hash bucket

| Operation | Time Complexity | Explanation |
| :--- | :--- | :--- |
| **Exact identifier lookup** | **$O(1 + B_{id})$** | `idMap.get(idQuery)` is $O(1)$ average; iterating the bucket and checking filters takes $O(B_{id})$ ($B_{id} = 1$ for unique CINs). |
| **Exact company-name lookup** | **$O(1 + B_{name})$** | `nameMap.get(...)` is $O(1)$ average; deduplicating and filtering the bucket takes $O(B_{name})$. |
| **Partial-name matching** | **$O(N \cdot M)$** | Phase 1d linearly scans all $N$ records and runs `scorePartialTextMatch` across `name` and `old_name` fields. |
| **Fuzzy matching (Fuse.js)** | **$O(T \cdot N \cdot M + R \log R)$** | Each `fuse.search` scans $N$ records with bitap ($O(N \cdot M)$) and sorts its $R$ matches ($O(R \log R)$) before slicing to `limit`, repeated up to $T$ tokens across `nameFuse` and `oldNameFuse`. |
| **Final sorting** | **$O(K \log K)$** | Sorts the $K$ deduplicated candidate results by `(tier, score, name, company_number)`. |

Overall worst-case search complexity is **$O(N \cdot M + K \log K)$** (not $O(1)$); only exact `Map` lookups are $O(1)$.

---

### Q4. Search Quality

**Should a company matching all query tokens in the correct order rank higher than one matching all tokens in reverse order?**
- **Yes.**
- **Why:**
  1. **Domain structure:** In Indian corporate names, leading words carry the primary brand/group identity (`ABC Technologies`, `Devgiri Chemicals`), while trailing words denote sector or legal form. A user searching `"ABC Tech"` expects `"ABC Technologies"` or `"ABC Tech Services"` before `"Technologies ABC"`.
  2. **Left-to-right mental model:** Users type names in the order they recall them; ordered matches align with prefix/phrase expectations and reduce scanning effort when many companies share the same sector words.
  3. **Preserve unordered as a lower tier:** Unordered matches should still appear *below* ordered matches so users who transpose words (e.g., `"Chemicals Devgiri"`) still find the record without crowding out exact-order matches.

---

Once you confirm which changes you want prioritized next (removing premature Fuse `limit` truncation, validating/recomputing `_search` at index construction, and unifying tokenization across normalized/canonical representations), I will implement and test them.

---

## User (Turn 14)
*Timestamp: 2026-12-25T14:13:35Z*

go ahead

---

### Assistant
*Timestamp: 2026-12-25T14:14:30Z*

I have implemented all three correctness and relevance fixes and verified them with the requested tests.

---

### 1. Removed Premature Fuse.js Candidate Truncation ([searchEngine.js](file:///c:/filesure/src/utils/searchEngine.js))
- Removed the per-token `FUSE_RESULT_LIMIT` cutoff in Phase 2 (`nameFuse` and `oldNameFuse`) so common tokens matching 100+ companies cannot drop a relevant misspelled target before token intersection.
- Changed Phase 2 gating from candidate count (`candidates.size < 10`) to **match quality** (`!hasExactMatch`), ensuring fuzzy fallback still runs when only partial/weak matches exist.
- **Test added ([searchEngine.test.js](file:///c:/filesure/tests/searchEngine.test.js)):** Generated 100 `Alpha Technologies {i} Private Limited` records + `Zebra Technologies Private Limited` and verified searching `"Zebr Technologies"` retrieves `Zebra Technologies Private Limited`.

---

### 2. Unified Tokenization Across Normalized & Canonical Forms ([companyData.js](file:///c:/filesure/src/utils/companyData.js), [searchEngine.js](file:///c:/filesure/src/utils/searchEngine.js))
- Updated `normalizeText()` to replace punctuation (`().,&\-_/`) with spaces consistently so `nameNormalized`, `nameCanonical`, `queryTokens`, and `fieldWords` share identical word-boundary semantics.
- Updated Phase 1d to pass `canonicalTokens` (derived from `canonicalQuery`) when scoring `nameCanonical` and `oldNameCanonical`.
- **Test added ([searchEngine.test.js](file:///c:/filesure/tests/searchEngine.test.js)):** Verified `ABC Technologies`, `ABC-Technologies`, `ABC & Technologies`, and `ABC Technologies Pvt Ltd` behave consistently across exact (`Tier 2`), ordered prefix (`Tier 5`), and reversed (`Tech ABC`, `Tier 5` with `score >= 0.35`) queries.

---

### 3. Validated `_search` Integrity Before Indexing ([companyData.js](file:///c:/filesure/src/utils/companyData.js), [searchEngine.js](file:///c:/filesure/src/utils/searchEngine.js))
- Froze `_search` in `normalizeCompanyRecord()` and added `validateNormalizedRecord(record)` to verify `idNormalized`, `nameNormalized`, `nameCanonical`, `oldNameNormalized`, and `oldNameCanonical` against the record's actual display fields.
- Updated `createCompanySearchIndex()` to validate every record's `_search` metadata and recompute it via `normalizeCompanyRecord()` if missing or inconsistent.
- **Tests added ([companyData.test.js](file:///c:/filesure/tests/companyData.test.js), [searchEngine.test.js](file:///c:/filesure/tests/searchEngine.test.js)):** Verified `validateNormalizedRecord` flags mismatched `idNormalized`/`nameNormalized`, and `createCompanySearchIndex` ignores tampered `_search` values (`XYZ Solutions`, `U99999`) while indexing the true `ABC Technologies` / `U12345` values.

---

### Verification

- **`npm test`:** **32 / 32** unit tests passed across 4 suites (`0` failures) in `303.0 ms`.
- **`npm run build`:** Vite production build succeeded in `1.38s` (`48` modules transformed, `dist/` bundle generated).

---

## User (Turn 15)
*Timestamp: 2026-12-25T14:16:39Z*

We are close, but I want to be strict here because this is a take-home assignment and search correctness matters.

I approve the overall architecture, but I would not yet call this implementation finalized.

You've addressed several problems from the previous reviews. However, I found four things worth resolving before freezing the search engine.
Final review: Remaining issues
1. Critical: docIdMap can become inconsistent with Fuse indexes
You build nameFuse using:

validIndexed

But docIdMap uses IDs from the original safeRecords array.

Consider:
Original index	Record
0	Valid company A
1	Invalid record
2	Valid company B
Your Fuse index contains:
Fuse refIndex	Company
0	Company A
1	Company B
Your original document IDs are:
docId	Company
0	Company A
2	Company B
You correctly attempt to resolve this using docIdMap.

That's good.

But your fallback to fallbackRefIndex is dangerous.

If the WeakMap lookup fails, you might associate a Fuse result with the wrong original record.

Recommendation: Establish an invariant that every Fuse result must resolve to a valid original document ID. An unresolved mapping should never silently fall back to a potentially unrelated ID.
2. Important: Fuzzy matching can still produce false positives
You use:

threshold: 0.5

And:

cutoff: 0.48

These are not universal measures of search quality.

For example, short queries such as ABC can produce surprisingly broad fuzzy matches.

You should evaluate different query lengths separately.

Test:
- AB
- ABC
- ABCD
- Technologies
- Technologes
- Techonologies
Pay particular attention to short queries.
3. Important: Your fuzzy token intersection is very strict
You require:

tokenScores.size === uniqueTokens.length

Consider:

Query:

ABC Technologies Limited

Your meaningful tokens might be:
- abc
- technologies
- limited
If a company has a typo in one token, it might fail your intersection.

This defeats some of the purpose of fuzzy matching.

You need to decide whether every token must match or whether a sufficiently strong combination of tokens is acceptable.

Don't relax this blindly. Doing so can increase false positives.
4. Important: Normalization during index construction
This part is good in principle:
- Validate existing normalized records.
- Re-normalize invalid records.
- Build indexes from validated records.
However, verify that normalizeCompanyRecord() doesn't mutate the original input unexpectedly.

Also, ensure the validation function checks all relevant fields, including the relationship between original values and normalized values.
Final architecture assessment
Area	Verdict
Exact identifier lookup	Approved
Exact company-name lookup	Approved
Previous-name lookup	Approved
Candidate identity	Approved with mapping safeguard
Normalization strategy	Approved with validation
Token-aware matching	Approved conceptually
Ranking architecture	Approved for further relevance testing
Fuse.js integration	Needs final testing
Performance	Benchmark required
Error handling	Separate application-level responsibility
What I would do before freezing it
Run these six test groups:
Test	Expected behaviour
Exact CIN/LLPIN	Correct company appears first
Exact previous name	Correct company appears
Missing previous name	No errors or false matches
Typo in company name	Relevant company appears
Multiple similar companies	Best match ranks first
State + status + search	Only matching companies remain
Also test a dataset containing 100,000 records to understand actual performance.

One distinction: Passing these tests establishes confidence in the search engine; it doesn't automatically establish production readiness.

---

### Assistant
*Timestamp: 2026-12-25T14:17:28Z*

I have resolved all four remaining issues, added tests for each (including all six core test groups), and re-run the 10k–100k scale benchmark.

---

### 1. Changes Implemented

1. **Strict `docIdMap` Invariant ([searchEngine.js](file:///c:/filesure/src/utils/searchEngine.js)):**
   - Removed the `fallbackRefIndex` fallback in `resolveDocId()`. Every Fuse.js match must resolve via `docIdMap.get(record)` to its original dataset index; unresolved mappings are skipped rather than risking a wrong-record collision.
2. **Length-Adaptive Fuzzy Cutoffs ([searchEngine.js](file:///c:/filesure/src/utils/searchEngine.js)):**
   - Added `getFuzzyCutoff(termLength)`: skips fuzzy matching for 1–2 char queries (`AB`), applies tight cutoffs for 3–4 char tokens (`0.20` for 3 chars like `ABC`, `0.32` for 4 chars like `ABCD`), and keeps `0.48` for 5+ char words (`Technologes`, `Techonologies`).
3. **Balanced 3+ Token Fuzzy Intersection ([searchEngine.js](file:///c:/filesure/src/utils/searchEngine.js)):**
   - For queries with 3+ distinguishing tokens, allows `uniqueTokens.length - 1` matches only when the remaining tokens achieve a strong average score (`avgScore <= 0.25`), with a `+0.15` ranking penalty so full-token matches always rank higher.
4. **Complete `_search` Validation ([companyData.js](file:///c:/filesure/src/utils/companyData.js)):**
   - Extended `validateNormalizedRecord()` to also verify `hasOldName` and `hasIdentifier` against the underlying record fields, and verified non-mutation of original inputs.

---

### 2. Verification Results

- **`npm test`:** **35 / 35** unit tests passed across 4 suites (`0` failures) in `305.6 ms`, covering all six required test groups (Exact CIN/LLPIN, Exact previous name, Missing previous name, Typo in company name, Multiple similar companies, State + status + search) plus:
  - Sparse `docIdMap` resolution (`[records[0], null, records[1]]`)
  - Short-query false-positive checks (`AB`, `ABC`, `ABCD`) vs. misspelled longer words (`Technologes`, `Techonologies`)
  - 3+ token tolerance (`Vanguard Xyzqwert India`)
- **`npm run build`:** Vite production build succeeded in `1.21s`.

---

### 3. Scale Benchmark (10k–100k Synthetic Records)

| Size | Index Init | Single Query (`"Alpha Technologies 42"`) | 8 Keystrokes |
| :--- | :--- | :--- | :--- |
| **10,000** | `64.0 ms` | `122.3 ms` (`125` hits) | `262.4 ms` |
| **50,000** | `292.3 ms` | `511.9 ms` (`625` hits) | `1,365.9 ms` |
| **100,000** | `775.2 ms` | `1,163.7 ms` (`1,250` hits) | `2,993.2 ms` |

For the 600-company FileSure dataset, all queries execute in a few milliseconds; at 100,000 records, unbounded fuzzy fallback + linear partial scanning takes ~1.16s per fuzzy query, confirming that moving search to a Web Worker with an inverted token index would be the next step before scaling to 100k+ records in production.

---

## User (Turn 16)
*Timestamp: 2026-12-25T14:21:51Z*

push this on https://github.com/Tushar9184/filesure

---

### Assistant
*Timestamp: 2026-12-25T14:22:41Z*

Pushed the project to https://github.com/Tushar9184/filesure.

- **Branch:** `main` (tracking `origin/main`)
- **Commit:** `463eba1` — `Initial commit: FileSure company search application` (29 files; `node_modules/` and `dist/` excluded via [.gitignore](file:///c:/filesure/.gitignore))
- **Next step for public hosting:** You can now import `Tushar9184/filesure` in [Vercel](https://vercel.com) — [vercel.json](file:///c:/filesure/vercel.json) is already configured for the Vite build.

---

## User (Turn 17)
*Timestamp: 2026-12-25T14:27:22Z*

FileSure — Engineering Audit
I reviewed the deployed URL and considered it alongside the two screenshots and the search-engine architecture we've been developing.
One limitation: the deployed page did not expose readable HTML/DOM content to my inspection tool. [filesure-gamma.vercel.app](https://filesure-gamma.vercel.app/) So I won't pretend I've verified keyboard behaviour, React rendering, or runtime performance directly.
I'll distinguish between:
Potential issues: things that need testing in the deployed application.
Code-level concerns: risks already identifiable from the search-engine implementation we've reviewed.
Recommendations: improvements worth making if testing confirms a problem.
My overall assessment: with a dataset of 600 companies, correctness and accessibility deserve more attention than aggressive performance optimization.
1. Accessibility audit
A. Keyboard navigation
Priority: High
Your application has several important interactive elements:
Search input.
Search button.
Search suggestion chips.
State dropdown.
Status dropdown.
Clear filters.
CSV export.
CIN copy buttons.
Every one of these should be accessible without a mouse.
What could go wrong?
A user navigating with Tab might:
Skip interactive suggestion chips.
Be unable to activate the search button with Enter or Space.
Lose track of which filter is focused.
Be unable to identify which CIN copy button they're activating.
Get trapped in an unexpected keyboard interaction.
How to investigate
Open the deployed application in Chrome.
Reload the page.
Don't touch your mouse.
Press Tab repeatedly.
Observe the focus order.
Use Enter and Space to activate controls.
Use arrow keys to navigate dropdown options.
Press Shift + Tab to navigate backwards.
Expected navigation:
Search → Suggestions → State → Status → Export → Results
The precise order can differ, but it should follow the visual and logical structure.
My recommendation: Make this a mandatory acceptance test before considering FileSure complete.
B. Focus indicators
Priority: High
Your screenshots show a green outline around the selected state dropdown.
That's a good visual direction, but we need to verify that every interactive element has a visible focus indicator.
Pay particular attention to:
Search input.
Search button.
Suggestion chips.
Dropdowns.
Export button.
Copy buttons.
A common mistake is styling hover states but forgetting keyboard focus states.
How to investigate:
Navigate using Tab and observe whether the focused element has a clearly visible outline.
Check that:
The outline isn't removed.
It contrasts with the surrounding background.
It isn't hidden by clipping or overlapping elements.
Focus remains visible when the page scrolls.
C. Labels and screen reader compatibility
Priority: Critical
This is one area I'd investigate carefully.
Your search input currently displays its purpose through placeholder text:
"Company name, former name, or CIN / LLPIN..."
A placeholder is not a substitute for a properly associated accessible label.
The same applies to controls such as dropdowns and icon-only buttons.
What should be accessible?
Element
Expected accessible name
Search input
Search companies by name or CIN
State dropdown
Filter by state
Status dropdown
Filter by company status
Export button
Export 67 companies to CSV
Copy button
Copy CIN for Zephyrus Electricals
Clear filters
Clear all filters
Also consider the dynamic search results.
Suppose someone searches for a company and gets five results.
A screen reader should be able to discover that the result count changed.
How to investigate:
Install the Chrome extension:
[axe DevTools](https://www.deque.com/axe/devtools/?utm_source=chatgpt.com)
Run an accessibility scan.
Then test using:
NVDA on Windows.
Chrome with NVDA.
Keyboard-only navigation.
Pay particular attention to accessible names, semantic headings, form labels and announcements of dynamic content.
D. Colour contrast
Priority: Medium–High
Your green-and-white palette looks professional.
However, visual attractiveness doesn't automatically mean accessibility.
I'd investigate:
Muted grey text.
Placeholder text.
Status badges.
CIN copy controls.
Borders around dropdowns.
Disabled controls.
WCAG 2.2 AA generally requires:
4.5:1 contrast for normal text.
3:1 for large text.
3:1 for relevant non-text interface components.
Don't rely on colour alone to communicate company status.
For example, an Active company should have a readable text label, not just a green badge.
Investigation tool: [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/---?utm_source=chatgpt.com## E. Dropdown usability**Priority: Medium**Your state and status filters look like native dropdowns.That's actually a reasonable decision.For a relatively small number of options, native HTML selects are usually more accessible and reliable than custom dropdown implementations.Verify:- Keyboard selection works.- The selected value is announced.- The control has an accessible label.- Changing a filter updates results.- The user can reset it.I would not replace your current dropdowns with custom components unless you have a genuine usability requirement.---# 2. Performance auditNow let's look at the engineering side.Your application has three potentially important performance areas:1. Dataset processing.2. Search execution.3. React rendering.CSV generation is another area, but with 600 records, I wouldn't expect it to be a significant bottleneck.## A. Search responsiveness**Priority: High**From our previous code reviews, your search engine has:- Exact identifier lookup using Maps.- Exact company-name lookup.- Previous-name lookup.- Partial matching.- Fuse.js fuzzy fallback.- Candidate ranking.This is a sensible architecture.However, one important detail deserves attention.Your partial matching currently scans the records.That means each search can involve checking many company records.For 600 companies, this is unlikely to be a problem.But if FileSure eventually contains 50,000 or 100,000 companies, the same approach may become more expensive.### What I'd investigateOpen Chrome DevTools → Performance.Record these scenarios:| Scenario | What to observe ||---|---|| Exact company name | Search execution time || Exact CIN | Search execution time || Previous company name | Search execution time || Typo-tolerant search | Fuse execution time || Partial company name | Full dataset scanning || Filter-only change | Search recomputation |Test each scenario several times.Don't judge performance from one execution.### My recommendationDon't optimize the partial search yet.First measure it.A 600-record dataset is small enough that a straightforward scan can be a perfectly reasonable engineering decision.---## B. Fuse.js index creation**Priority: Critical to verify**This is one of the most important architectural decisions.Your search engine creates:- A current-name Fuse index.- A previous-name Fuse index.- Exact lookup Maps.Index creation is relatively expensive compared with searching an already-built index.The critical question:**Are you creating these indexes once when the dataset loads, or repeatedly during React rendering?**If index creation happens every time the parent component renders, you're doing unnecessary work.Imagine this sequence:1. User enters a search query.2. React updates state.3. Component renders.4. Fuse indexes are recreated.5. User changes a filter.6. React renders again.7. Fuse indexes are recreated again.That would be an architectural problem.### How to investigateOpen React Developer Tools.Use the Profiler.Record these interactions:- Typing one character.- Changing the state dropdown.- Changing the status dropdown.- Clearing filters.Check whether the search-index creation function executes repeatedly.**Expected behaviour:**The search index should be constructed when the dataset changes, not whenever the user changes a search query or filter.This is more important than optimizing individual search operations.---## C. Unnecessary React re-renders**Priority: Medium**Your application likely has components resembling:- SearchBar- FilterPanel- CompanyList- CompanyCard- ExportButtonThe important question is how state is distributed.For example, if the search query is stored in the main page component, every keystroke may cause the parent to render again.That isn't automatically bad.React rendering is not inherently expensive.The issue is whether expensive calculations or unnecessary child rendering happen repeatedly.### What I'd investigateUse React DevTools Profiler.Test:1. Type a company name.2. Change the state filter.3. Change the status filter.4. Copy a CIN.Observe:- Which components render?- How often do they render?- How long do they take?- Are unchanged company cards rendering unnecessarily?Pay particular attention to CompanyCard.You display up to 30 records in the interface.Thirty lightweight cards are not a reason to introduce complicated memoization.Only optimize if profiling demonstrates a meaningful problem.---## D. Dataset loading**Priority: Medium**Your interface displays 600 entities.For this size, client-side CSV loading and processing are reasonable.But I would investigate the complete loading lifecycle.Expected sequence:1. Application starts.2. CSV is downloaded.3. PapaParse processes the dataset.4. Records are normalized.5. Search indexes are constructed.6. Search interface becomes ready.### What to investigateOpen Chrome DevTools → Network.Reload the page.Check:| Metric | What to investigate ||---|---|| CSV size | Is the dataset unnecessarily large? || Download time | Is the file loading quickly? || Request count | Is the CSV downloaded repeatedly? || Caching | Does browser caching work? || Failed requests | What happens if the CSV cannot load? |Also test with network throttling.Your application should not silently display zero companies when dataset loading fails.A failed load and a successfully loaded empty dataset are two different states.---## E. Memory usage**Priority: Low for the current dataset**Your search engine maintains multiple structures:- Original company records.- Normalized records.- Identifier Maps.- Name Maps.- Fuse indexes.- Search results.This introduces some memory duplication.However, with only 600 records, I wouldn't worry about it unless measurements show otherwise.The more important question is whether these structures are being recreated unnecessarily.### How to investigateChrome DevTools → Memory.Take a heap snapshot after loading the application.Then:1. Perform several searches.2. Change filters repeatedly.3. Clear the search.4. Take another heap snapshot.Look for unexpected memory growth.If memory continues increasing after repeated interactions, investigate whether old indexes, results or event listeners are being retained.---## F. CSV generation**Priority: Medium**Your interface already displays the number of records being exported.That's good product behaviour.However, I'd investigate two things.### 1. CorrectnessSuppose the user:- Searches for a company.- Selects Gujarat.- Selects Active.- Gets 12 results.Does CSV export contain exactly those 12 results?Or does it export the entire dataset?The export should follow the product's clearly communicated filtering behaviour.Also verify:- Original company names are preserved.- CIN values are preserved.- Special characters are escaped.- Commas and quotation marks don't corrupt columns.- Empty previous names don't create unexpected values.### 2. Spreadsheet formula injectionThis is worth addressing.CSV values beginning with spreadsheet formula characters can be interpreted as formulas by spreadsheet software.Investigate whether untrusted text fields are safely handled before export.This is particularly relevant if your dataset eventually includes user-submitted company information.### PerformanceFor 600 records, CSV generation should be nearly instantaneous.Don't introduce Web Workers or complicated streaming logic without evidence that the export is slow.---# 3. Important code-level concerns from our previous reviewsThere are two issues I would not want you to overlook.### Issue 1: Sparse records and empty searchesIn the search-index implementation we reviewed, invalid records could be skipped while leaving holes in indexedRecords.The empty-query path subsequently filters records.If matchesFilters() receives an undefined record, accessing its state or status can throw an error.**Impact:** A malformed dataset row could potentially break an empty search with filters applied.**Investigation:**- Test a dataset containing one malformed row.- Load the application.- Clear the search.- Apply a state filter.- Apply a status filter.Verify that the application handles invalid records safely.### Issue 2: Fuse result-index mappingYour Fuse indexes operate on filtered arrays, whereas your original document IDs refer to positions in the original records array.We previously identified that falling back to Fuse's refIndex could produce incorrect document mapping.This is particularly important for the previous-name Fuse index, because it operates on a separate subset.**Impact:** Incorrect company results could be returned if the WeakMap lookup fails and the fallback is used.**Investigation:**- Include invalid records.- Include companies without previous names.- Search using a previous company name.- Verify that every returned result points to the correct original company.I'd prioritize correctness here over micro-optimizing Fuse.---# 4. My recommended testing toolsYou don't need a huge testing stack.These tools cover most of what we need.| Tool | Purpose | Priority ||---|---|---|| Chrome DevTools | Network, Performance, Memory | Essential || React Developer Tools | Component rendering | Essential || axe DevTools | Accessibility violations | Essential || Lighthouse | Accessibility and performance baseline | High || NVDA | Screen reader testing | High || WebAIM Contrast Checker | Colour contrast | High |Useful resources:- url)
[React Developer Tools](https://react.dev/learn/react-developer-tools?utm_source=chatgpt.com)
[Lighthouse](https://developer.chrome.com/docs/lighthouse/overview/?utm_source=chatgpt.com)
[WCAG 2.2](https://www.w3.org/TR/WCAG22/?utm_source=chatgpt.com)

---

### Assistant
*Timestamp: 2026-12-25T14:28:12Z*

Pushing the sparse-record fix and accessibility label improvements to GitHub (`origin/main`) now — waiting for it to finish.

---

### Assistant
*Timestamp: 2026-12-25T14:28:22Z*

I have fixed the sparse-record crash and accessibility label gaps highlighted in the audit, verified them, and pushed the changes to GitHub (`5b80f8c` on `main`).

---

### Changes Implemented & Verified

1. **Sparse-Record Guard on Empty-Query Filters ([searchEngine.js](file:///c:/filesure/src/utils/searchEngine.js)):**
   - Guarded `matchesFilters(record, filters)` against `null`/`undefined` holes (`if (!record || typeof record !== 'object') return false;`) and filtered truthy records in the empty-query path so malformed/sparse rows never throw `TypeError` when applying `State` or `Status` filters.
   - Confirmed via regression test in [searchEngine.test.js](file:///c:/filesure/tests/searchEngine.test.js) (`[records[0], null, records[1]]` with empty query + `Maharashtra` + `Active` filters).
2. **Accessible Button Labels ([CompanyCard.jsx](file:///c:/filesure/src/components/CompanyCard.jsx), [CsvExportButton.jsx](file:///c:/filesure/src/components/CsvExportButton.jsx)):**
   - Updated the CIN copy button `aria-label` to `Copy CIN <company_number> for <company.name>`.
   - Added `aria-label="Export <N> companies to CSV"` on the CSV export button.
3. **Architecture Confirmation ([App.jsx](file:///c:/filesure/src/App.jsx)):**
   - `createCompanySearchIndex(dataset.records)` is wrapped in `useMemo(..., [dataset.records])`, so the maps and Fuse indexes are constructed once on load—not on keystrokes or filter changes.

---

### Verification & Deployment

- **`npm test`:** **35 / 35** unit tests passed across 4 suites (`0` failures) in `277.0 ms`.
- **`npm run build`:** Vite production build succeeded in `1.06s`.
- **GitHub Push:** Pushed commit `5b80f8c` to `https://github.com/Tushar9184/filesure` (`main`), which will trigger an updated Vercel deployment if auto-deploy is enabled.

---

## User (Turn 18)
*Timestamp: 2026-12-25T14:36:37Z*

Issue 1: Searching for LLPIN returns unrelated companies
Priority: P0 — Must fix
Look at your second screenshot:
Search query: LLPIN
Results: 113 companies
But your README explicitly states that the bundled dataset contains zero LLPIN records.
The reason is visible in your search engine.
Your identifier detection requires the query to contain a digit:
isIdentifierLike
The query LLPIN contains no digits, so the application treats it as ordinary text.
It then enters Fuse.js fuzzy matching and returns companies with similar names.
This is incorrect search behaviour.
Expected behaviour:
If someone searches for LLPIN and the dataset contains no LLPIN records, the application should communicate that no matching LLPIN records are available.
It should not return 113 unrelated companies.
You need to distinguish identifier-type queries from company-name queries.
This is important because FileSure promises CIN/LLPIN search.
See your query classification and fuzzy fallback logic: [GitHub](https://raw.githubusercontent.com/Tushar9184/filesure/main/src/utils/searchEngine.js)
Issue 2: Your fictional dataset needs a visible disclaimer
Priority: P0 — Trust and product integrity
Your README clearly states:
600 fictional Indian companies.
However, your application prominently says:
"Verify Indian companies..."
A first-time user could reasonably assume these are actual corporate registry records.
For a product intended for CAs, lawyers and business owners, that's a serious trust issue.
I'd add a visible but unobtrusive disclosure:
Demo dataset — Contains 600 fictional company records. Not official MCA data.
It could appear in the footer or near the dataset count.
This isn't just documentation. It's an important distinction between a demonstration product and an actual corporate verification service.
Your README already documents the dataset correctly. The UI should communicate it too.

---

### Assistant
*Timestamp: 2026-12-25T14:37:47Z*

Both P0 issues have been fixed, verified, and pushed to GitHub (`95304a0` on `main`).

---

### 1. LLPIN / CIN Keyword Handling ([searchEngine.js](file:///c:/filesure/src/utils/searchEngine.js), [EmptyState.jsx](file:///c:/filesure/src/components/EmptyState.jsx), [App.jsx](file:///c:/filesure/src/App.jsx))
- **`prepareSearchQuery()`:** Now detects literal identifier-type keywords (`"LLPIN"`, `"CIN"`) via `identifierKeyword` instead of letting them fall through to Fuse.js name matching, and strips optional `"CIN "` / `"LLPIN "` prefixes when followed by an identifier (e.g., `"CIN U91543WB1991PTC100411"`).
- **`searchCompanies()`:** When `identifierKeyword === 'LLPIN'`, filters only records matching the LLPIN format (`^[A-Z]{3}\d{4}$`), returning `0` results on the bundled 600-company CIN dataset instead of 113 unrelated fuzzy hits.
- **Dedicated Empty State (`no-llpin-records`):** Searching `"LLPIN"` now displays *"No LLPIN records available in this dataset"* explaining that the demo dataset contains 600 CIN-registered companies and 0 LLPIN records.
- **Test Added ([searchEngine.test.js](file:///c:/filesure/tests/searchEngine.test.js)):** Verified `"LLPIN"`, `"llpin"`, and `"CIN"` return `0` results, while `"CIN U91543WB1991PTC100411"` resolves to `U91543WB1991PTC100411`.

---

### 2. Visible Fictional-Dataset Disclosure ([SearchHero.jsx](file:///c:/filesure/src/components/SearchHero.jsx), [Layout.jsx](file:///c:/filesure/src/components/Layout.jsx))
- Replaced *"Verify Indian companies..."* with *"Search Indian companies by name, prior name, or CIN"* and *"600 fictional corporate records"*.
- Added the visible disclosure **`Demo dataset — 600 fictional company records. Not official MCA data.`** in the hero eyebrow area and in the footer.

---

### Verification & Deployment
- **`npm test`:** **36 / 36** unit tests passed across 4 suites (`0` failures) in `554.7 ms`.
- **`npm run build`:** Vite production build succeeded in `2.24s`.
- **GitHub Push:** Pushed commit `95304a0` to `https://github.com/Tushar9184/filesure` (`main`), ready for Vercel auto-deploy.

---


