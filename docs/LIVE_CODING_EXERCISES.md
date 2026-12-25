# Live Coding Exercises & AI-Assisted Workflow

## 5 Realistic Interview Exercises

### 1. Add an Incorporation-Year Filter

- **Behavior:** Filter companies by incorporation year (e.g., `2023`, `1991`) derived dynamically from `company.incorporated.slice(0, 4)`.
- **Files:** `src/lib/filters/filterTypes.ts`, `src/lib/filters/filterOptions.ts`, `src/lib/filters/companyFilters.ts`, `src/hooks/useCompanyFilters.ts`, `src/components/filters/FilterPanel.tsx`, `src/components/filters/ActiveFilterChips.tsx`.
- **Edge cases:** Missing/invalid dates, year chip removal without clearing state/status, reset preserving search query.
- **Test:** Add cases to `tests/companyFilters.test.ts` verifying AND logic with state + status + year.

### 2. Improve Short-Query Matching

- **Behavior:** Allow exact 2-character prefix matches on `name` while still disabling noisy fuzzy search for `< 3` chars.
- **Files:** `src/lib/search/searchMatcher.ts`.
- **Edge cases:** 1-char query still returns `[]`, punctuation-only queries return `[]`, exact matches still rank #1.
- **Test:** Add assertions in `tests/searchEngine.test.ts`.

### 3. Add Sorting by Incorporation Date

- **Behavior:** Let users toggle between `Relevance` (default Stage 3 order), `Newest first`, and `Oldest first`.
- **Files:** `src/App.tsx`, new small `SortSelect` component, sort helper in `src/lib/filters/`.
- **Edge cases:** Do not mutate `filteredResults` in place; use `company_number` as stable tie-breaker.
- **Test:** Verify default order equals Stage 3 ranking and newest/oldest order matches ISO dates.

### 4. Add a Company Detail Expansion

- **Behavior:** Add an expandable panel showing raw CSV fields and validation metadata.
- **Files:** `src/components/company/CompanyResultCard.tsx`.
- **Edge cases:** Keyboard Enter/Space toggle, missing `old_name`, long strings wrapping cleanly on 360px.
- **Test:** Extend `tests/companyResultCard.test.tsx`.

### 5. Add a New CSV Export Column (`match_type`)

- **Behavior:** Optionally include a `match_type` column when exporting **current search results** while keeping **all** / **filtered** exports strictly raw.
- **Files:** `src/lib/exportCsv.ts`, `src/components/export/ExportMenu.tsx`.
- **Edge cases:** Empty `match_type` when unfiltered, formula-safe quoting, existing roundtrip test stays green.
- **Test:** Extend `tests/exportCsv.test.ts`.

---

## AI-Assisted Live Coding Workflow

1. **Understand:** Restate the requirement and edge cases in your own words.
2. **Locate:** Point to the exact file(s) (`src/lib/filters/*`, `src/lib/search/*`, etc.).
3. **Explain current behavior:** Briefly describe how the existing function works.
4. **Prompt tightly:** Constrain scope, files, and tests.
5. **Review diff:** Inspect every changed line before accepting.
6. **Verify:** Run `npm run test`, `npm run lint`, and `npm run build`.
7. **Explain:** Summarize what changed and why in plain terms.

### Reusable Prompts

- **Code explanation:** _"Explain how `filterSearchResults` in `src/lib/filters/companyFilters.ts` preserves Stage 3 ranking without mutating inputs."_
- **Bug diagnosis:** _"Why does searching `'X'` fail to match `'Y'` in `tests/searchEngine.test.ts`? Inspect Fuse.js scoring before changing code."_
- **Small feature:** _"Add an optional `year` filter to `src/lib/filters/*` using existing AND logic. Keep `src/lib/search/*` unchanged. Add unit tests."_
- **Refactoring:** _"Extract the date formatting logic into a pure helper with no behavior change and run `npm run test`."_
- **Test generation:** _"Write Vitest tests for `ExportMenu.tsx` covering toggle, Escape close, disabled empty scope, and success feedback."_
- **Regression check:** _"Review `git diff` and check for unused code, `any`, broken accessibility attributes, or unintended behavior changes."_
