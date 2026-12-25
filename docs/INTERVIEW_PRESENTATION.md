# Interview Presentation Notes — FileSure Company Search

## 60-Second Introduction

> "I built **FileSure Company Search**, a client-side Indian corporate lookup application using React, TypeScript, Vite, Tailwind CSS, PapaParse, and Fuse.js. It searches a fictional 600-record company dataset. The core problem is that people rarely know a company's exact registered name — they might remember a former name after a rebrand, only part of a CIN, or make a typo. FileSure solves this with a deterministic hybrid search engine, explainable match badges, dynamic state and status filters, and formula-safe CSV export."

## 3-Minute Technical Overview

1. **Data layer (`src/data/`):** Fetches `/companies.csv` with single-flight promise caching, parses via PapaParse (RFC 4180), validates errors/warnings/info separately, and preserves original `company.raw` strings alongside typed domain fields.
2. **Search engine (`src/lib/search/`):** Pre-normalizes CIN and company names once inside a memoized index. Runs deterministic exact/prefix/partial matching **before** Fuse.js fuzzy matching (`threshold: 0.38`, disabled for `< 3` chars), ranked in 9 deterministic tiers. Deduplicates strictly by `company_number` so duplicate company names (132 groups in the dataset) remain separate.
3. **Filtering & Export (`src/lib/filters/`, `src/lib/exportCsv.ts`):** Dynamic state/status options derived at runtime, AND-logic filtering applied on top of search results without rebuilding the search index, and three CSV export scopes using UTF-8 BOM + spreadsheet formula-injection sanitization.
4. **Quality & Readiness:** Strict TypeScript (`noUncheckedIndexedAccess`, zero `any`), ESLint, Prettier, 55 passing Vitest tests, `vercel.json`, and GitHub Actions CI.

## 5-Minute Walkthrough Order

1. **Home & dataset status bar** — 600 companies loaded, 10 states, 4 statuses, 90 with former names.
2. **Exact CIN & duplicate names** — `u63241up2023ptc100000` (ranked #1) and `Chandika Textiles Private Limited` (all 3 distinct CINs shown).
3. **Former name & typo tolerance** — `Everline Foods Pvt Ltd` → `Quillon Agro India Private Limited` (`Formerly:` highlight) and `Blupeek Infra` → `Bluepeak Infra India Limited`.
4. **Combined filters & chips** — State + Status AND logic, single chip removal, Clear all preserving query.
5. **CSV export & code** — Open `Export CSV`, explain `company.raw` preservation and `sanitizeCsvCell`.
6. **AI collaboration story** — Share the Stage 3 Fuse.js `score > 0.45` cutoff mistake caught by `tests/searchEngine.test.ts` and fixed cleanly.

## Key Design Decisions & Honest Limitations

- **Why CIN is the sole identity:** 132 duplicate current names exist across distinct CINs.
- **Why AI assistance was used honestly:** I used AI assistance iteratively across stages, verifying every change with strict TypeScript, ESLint, and real-dataset Vitest tests — including catching and fixing the Fuse.js cutoff bug.
- **Current limitations:** Static client-side dataset (fictional, not live MCA data), no cross-field multi-token search yet, `ExportMenu` UI tests and full `App` integration test are good next additions, and live Vercel deployment / raw `ai-chats/` exports / demo video are pending final user steps.
