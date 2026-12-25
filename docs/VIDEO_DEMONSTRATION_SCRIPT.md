# FileSure Company Search — Video Demonstration Script

**Target duration:** ~9 minutes 30 seconds (strictly under 10 minutes)  
**Requirements:** Face visible, screen visible, voice explaining the project, working app demo, one genuine design decision, code walkthrough, and one real AI mistake caught and corrected.

---

## 0:00–0:45 — Introduction

- **On screen:** FileSure Company Search home screen.
- **What to say:**
  > "Hi, I'm Surya. This is **FileSure Company Search** — a client-side Indian corporate discovery app built with React, TypeScript, Vite, Tailwind CSS, PapaParse, and Fuse.js. It searches a fictional 600-record Indian company dataset. The problem I wanted to solve is that users rarely know a company's exact legal name — they might remember a former name after a rebrand, only part of a CIN, or make a spelling mistake."

## 0:45–2:30 — Main Search Demonstration

- **Actions on screen:**
  1. Search `Chandika Textiles Private Limited` → show all **3 distinct CINs** returned (duplicates preserved).
  2. Search `Everline Foods Pvt Ltd` → show `Quillon Agro India Private Limited` (`U91543WB1991PTC100411`) matched via its former name with the amber `Formerly:` highlight and `Exact former-name match` badge.
  3. Search `u63241up2023ptc100000` (lowercase) → show exact CIN ranked #1.
  4. Search `Blupeek Infra` (typo) → show `Bluepeak Infra India Limited` found cleanly via fuzzy matching.
- **What to say:** Explain the 9-tier ranking hierarchy: exact CIN first, then exact current name, exact former name, prefixes, partials, and fuzzy matches last.

## 2:30–4:00 — Filters & Results

- **Actions on screen:**
  1. Keep a search query active (e.g., `Bluepeak` or `Private Limited`).
  2. Filter by **State** (e.g., `Maharashtra`) → show active chip.
  3. Filter by **Company status** (`Active`) → show AND logic narrowing results.
  4. Remove only the State chip → confirm Status remains and search query stays intact.
  5. Click **Clear all filters** → show full search results restored.
  6. Expand **"Why this result?"** on one card and click the **Copy CIN** button.

## 4:00–5:00 — CSV Export

- **Actions on screen:**
  1. Open the **Export CSV** dropdown showing all three scopes with live counts.
  2. Export **current search results** and **filtered companies** (and mention **Export all companies**).
  3. Open one downloaded CSV to show UTF-8 BOM, headers, and all 7 original columns preserved verbatim.

## 5:00–6:00 — Design Decision

- **On screen:** `src/lib/search/searchRanking.ts` and search results for `Chandika Textiles Private Limited`.
- **What to say:**
  > "In this dataset, 132 company names appear more than once across distinct CINs. A naive approach would deduplicate by company name and silently lose real records. Instead, I use `company_number` (CIN) as the sole stable identity everywhere — in validation, search deduplication, React keys, and CSV export. That guarantees duplicate names remain separate and distinguishable."

## 6:00–7:30 — Code Walkthrough

- **Files to show briefly (architecture level, not line by line):**
  - `src/data/companyParser.ts` & `src/data/companyValidator.ts` — RFC 4180 PapaParse loading + structured error/warning/info validation report.
  - `src/lib/search/searchEngine.ts` & `src/lib/search/searchNormalizer.ts` — separate CIN vs. name normalization + hybrid deterministic/Fuse.js pipeline.
  - `src/lib/filters/companyFilters.ts` — pure AND-logic filtering preserving Stage 3 ranking.
  - `src/lib/exportCsv.ts` — raw-record CSV serialization with formula-injection sanitization.

## 7:30–8:45 — Real AI Mistake & Correction

- **On screen:** `src/lib/search/searchMatcher.ts` and `tests/searchEngine.test.ts`.
- **Real example from Stage 3:**
  1. **What went wrong:** When configuring Fuse.js, the AI added a manual `if (score > 0.45) continue;` cutoff on top of Fuse's `threshold: 0.38`.
  2. **Why it failed:** Our Vitest test searching `'Blupeek Infra'` against the actual `public/companies.csv` failed because Fuse's weighted score for `'Bluepeak Infra India Limited'` was `0.544`, even though it was the **#1 hit** out of only 3 relevant matches.
  3. **How it was caught:** Automated testing in `tests/searchEngine.test.ts` flagged the failure immediately.
  4. **The fix:** Removed the redundant manual score cutoff while keeping Fuse's `threshold: 0.38` and `minMatchCharLength: 3` guard.
  5. **Verification:** Re-ran `npm run test` — all tests passed.

## 8:45–9:30 — Deployment & Conclusion

- **On screen:** GitHub repository (`https://github.com/suryasusharma/FileSure-Company-Search`) and live Vercel URL (once connected).
- **What to say:** Summarize the static client-side architecture, `vercel.json`, GitHub Actions CI, and realistic next steps (e.g., cross-field multi-token matching and sorting controls).
