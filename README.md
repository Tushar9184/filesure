# FileSure — Indian Company Search

A client-side corporate registry search application built for Chartered Accountants, legal counsel, business owners, and corporate professionals to search, disambiguate, filter, and export records across a dataset of 600 fictional Indian companies.

---

## 1. Project Overview

FileSure Company Search provides instant lookup over corporate records by registered name, previous/old name, or company identifier (CIN / LLPIN / registration number), with typo tolerance, state and status filtering, and RFC 4180 CSV export.

---

## 2. Problem Statement

Corporate registry lookups frequently suffer from three practical challenges:
- **Name collisions:** Multiple distinct legal entities share identical registered names (132 company names repeat in this dataset, up to 5 times across different states and statuses).
- **Historical name changes:** Entities are often searched by their former names, which may use abbreviated suffixes (`Pvt Ltd` vs. `Private Limited`).
- **Query imperfections:** Users enter minor spelling mistakes, inconsistent whitespace, lowercase identifiers, or hyphenated registration numbers.

This application resolves these issues while preserving the original dataset untouched for display and export.

---

## 3. Features

- **Hybrid Search:** Exact and partial CIN/LLPIN/company-number lookup, exact registered-name and previous-name matching, and typo-tolerant fuzzy search via Fuse.js.
- **Disambiguation:** Each result card displays the registered name, CIN/company number (with one-click copy), status badge, state, incorporation date, paid-up capital (INR), former name (when present), and an explicit match-reason indicator.
- **Faceted Filtering:** Filter by `State` (10 states/UTs) and `Company Status` (`Active`, `Amalgamated`, `Strike Off`, `Under Liquidation`)—individually or combined with search queries, with per-filter and reset-all controls.
- **Empty & Error States:** Distinct states for initial load, no search results, no results matching active filters, invalid/overly long queries (>160 characters or symbol-only), and dataset load errors.
- **CSV Export:** Exports all 600 records when unfiltered or the exact filtered/matched subset when active, displaying the export record count in the button label and generating descriptive filenames.
- **Responsive & Accessible UI:** Built for desktop and mobile viewports with keyboard shortcut (`/`) focus, `aria-live` announcements, and WCAG-conscious contrast.

---

## 4. Technology Stack

| Layer | Technology |
| :--- | :--- |
| UI Framework | React 19 |
| Build Tool | Vite 7 |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) |
| Fuzzy Search | Fuse.js 7 |
| CSV Parsing & Export | PapaParse 5 |
| Unit Testing | Node.js built-in test runner (`node:test`) |

---

## 5. Architecture

```text
filesure/
├── data/
│   └── companies.csv            # Unmodified 600-company dataset
├── src/
│   ├── components/
│   │   ├── CompanyCard.jsx      # Disambiguated entity card + Copy CIN
│   │   ├── CsvExportButton.jsx  # Filtered/full CSV download with count
│   │   ├── EmptyState.jsx       # Initial, no-result, invalid, & error states
│   │   ├── FilterBar.jsx        # State & Status dropdowns + active chips
│   │   ├── Layout.jsx           # Header, navigation, main shell, footer
│   │   ├── ResultsList.jsx      # Paginated result list (30 per batch)
│   │   ├── SearchHero.jsx       # Search bar, submit/clear, sample chips
│   │   └── StatusBadge.jsx      # Semantic status pill
│   ├── data/
│   │   └── loadCompanies.js     # Vite ?raw CSV loader
│   ├── utils/
│   │   ├── companyData.js       # CSV parsing, validation, & normalization
│   │   ├── companyFilters.js    # State/status filtering & filter helpers
│   │   ├── csvExport.js         # Papa.unparse export & formula sanitization
│   │   ├── formatters.js        # INR currency & UTC date formatting
│   │   └── searchEngine.js      # Hybrid tiered + Fuse.js search engine
│   ├── App.jsx                  # Application state & orchestration
│   ├── index.css                # Tailwind v4 import & @theme tokens
│   └── main.jsx                 # React DOM entry point
├── tests/                       # Unit tests for data, search, filters, CSV
├── index.html
├── package.json
├── vercel.json                  # Vercel static build & SPA rewrite config
└── vite.config.js
```

**Data flow:** `data/companies.csv` is parsed once via PapaParse, validated row-by-row (`validateCompanyRecord`), and normalized into immutable display snapshots (`raw`) plus derived `_search` fields (`normalizeCompanyRecord`) without mutating the source records.

---

## 6. Search Algorithm & Ranking Approach

Rather than relying on Fuse.js's default multi-key scoring (which distorts scores across fields of different lengths), `searchCompanies` uses a **two-phase, 6-tier hybrid pipeline** over two separate single-key Fuse.js indexes (`nameCanonical` and `oldNameCanonical`):

1. **Query Normalization:** Trims whitespace, caps queries at 160 characters, normalizes identifiers (uppercase, strips spaces/hyphens), and canonicalizes legal suffixes (`Private Limited` → `pvt ltd`, `Limited` → `ltd`).
2. **Phase 1 — Deterministic Tiers:**
   - **Tier 1:** Exact identifier match (CIN / LLPIN / company number).
   - **Tier 2:** Exact registered-name match.
   - **Tier 3:** Exact previous-name match.
   - **Tier 4:** Partial/prefix identifier match (identifier-like queries ≥ 3 characters).
   - **Tier 5 / 5.5:** Substring match on registered name (`5`) or previous name (`5.5`).
3. **Phase 2 — Tuned Fuse.js Fuzzy Fallback (Tiers 6 & 6.5):**
   - Single-token queries use whole-query Fuse matching (`ignoreLocation: true`, `fieldNormWeight: 0.15`, `threshold: 0.5`, score cutoff `0.48`).
   - Multi-word queries strip generic suffix stop-words (`pvt`, `ltd`, `llp`) and intersect per-token Fuse matches so all distinguishing tokens must match the same company, preventing false positives from shared words like `Private Limited`.
4. **Deduplication:** Results are deduplicated by normalized identifier, keeping only the highest-priority match tier per company.

On this 600-record dataset, observed query latencies in Node.js benchmarks range from `< 1 ms` (filter-only) to `~3–27 ms` (search queries).

---

## 7. Dataset Structure

`data/companies.csv` contains **600 records** with 7 columns:

| Column | Type | Notes |
| :--- | :--- | :--- |
| `company_number` | `string` | Unique 21-char CIN (`^[LU]\d{5}[A-Z]{2}\d{4}(PTC\|PLC)\d{6}$`) |
| `name` | `string` | Registered company name (132 names repeat across entities) |
| `old_name` | `string` | Previous name (populated in 90 rows; empty in 510 rows) |
| `state` | `string` | 10 Indian states/UTs |
| `incorporated` | `string` | ISO date (`YYYY-MM-DD`, `1985-01-05` to `2024-12-17`) |
| `status` | `string` | `Active` (339), `Amalgamated` (91), `Strike Off` (85), `Under Liquidation` (85) |
| `paid_up_capital_inr` | `integer` | Paid-up capital in INR (`200000` to `49900000`) |

---

## 8. Local Installation

Prerequisites: **Node.js 20+** and **npm**.

```bash
git clone <repository-url>
cd filesure
npm install
```

---

## 9. Development Commands

```bash
npm run dev      # Start Vite development server
npm run build    # Build production bundle into dist/
npm run preview  # Preview the production build locally
```

---

## 10. Testing Instructions

Run the unit test suite (25 tests across 4 suites covering data validation/normalization, hybrid search & typo tolerance, state/status filtering, and CSV export/escaping):

```bash
npm test
```

---

## 11. Deployment Instructions (Vercel)

The repository includes [vercel.json](vercel.json) configured for Vite static builds:

- **Via Git integration:** Push to GitHub/GitLab/Bitbucket and import the repository in [Vercel](https://vercel.com). Vercel will detect `vite`, run `npm run build`, and publish `dist/`.
- **Via Vercel CLI:**
  ```bash
  npm install -g vercel
  vercel --prod
  ```

---

## 12. Known Limitations

- **Identifier typo tolerance:** Exact and partial identifier matching is deterministic; transposed digits inside a CIN/LLPIN will not fuzzy-match (intentional to prevent returning the wrong legal entity).
- **Multi-word intersection:** Multi-word fuzzy queries require all distinguishing tokens to match; mixing a valid company word with an unrelated word yields no fuzzy match.
- **Short queries:** Queries under 2 characters do not trigger substring or fuzzy search.
- **Dataset scope:** The bundled CSV contains CINs only (0 LLPINs); LLPIN matching is verified via unit tests on synthetic records.
- **Client-side scaling:** Pre-indexing in memory is fast for 600 records; datasets of 50,000+ records would require server-side search or a Web Worker.

---

## 13. Future Improvements

- Highlight matched substrings directly within `CompanyCard` titles and previous names.
- Add sorting options (e.g., by incorporation date, paid-up capital, or alphabetical) and URL query-string synchronization for shareable searches.
- Add end-to-end browser tests (e.g., Playwright) to verify responsive layout and file downloads across viewports.
