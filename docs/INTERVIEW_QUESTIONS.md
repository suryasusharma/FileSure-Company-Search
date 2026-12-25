# Technical Interview Questions & Answers (30 Questions)

All answers reflect the **actual** FileSure Company Search repository.

## React (1–6)

1. **Why is `createCompanySearchIndex` wrapped in `useMemo`?**  
   _Concise:_ To avoid rebuilding the Fuse.js index on every keystroke or unrelated render.  
   _File:_ `src/hooks/useCompanySearch.ts`.
2. **How does `useCompanies` prevent stale state updates on unmount?**  
   _Concise:_ Uses a boolean `isActive` guard inside `useEffect` cleanup.  
   _File:_ `src/hooks/useCompanies.ts`.
3. **Why use a 220ms debounce in `useCompanySearch`?**  
   _Concise:_ Keeps typing smooth while avoiding redundant fuzzy searches; empty queries clear immediately.  
   _File:_ `src/hooks/useCompanySearch.ts`.
4. **Why is `useState` sufficient here instead of Redux or Zustand?**  
   _Concise:_ State is local to one screen (query, 2 filters, cached dataset). Adding a global store adds boilerplate with zero benefit.  
   _File:_ `src/App.tsx`.
5. **How did you avoid React's `set-state-in-effect` ESLint error?**  
   _Concise:_ Deferred clearing `debouncedQuery` via `setTimeout(..., 0)` and derived `effectiveQuery` during render.  
   _File:_ `src/hooks/useCompanySearch.ts`.
6. **How does `CopyCinButton` handle accessibility?**  
   _Concise:_ Dynamic `aria-label`, `sr-only` `aria-live="polite"` region, and visible focus ring.  
   _File:_ `src/components/company/CopyCinButton.tsx`.

## TypeScript (7–12)

7. **Why separate `CompanyCsvRow` from `Company`?**  
   _Concise:_ `CompanyCsvRow` keeps raw unmodified CSV strings for lossless export, while `Company` provides typed `old_name: string | null` and `paid_up_capital_inr: number`.  
   _File:_ `src/types/company.ts`.
8. **What does `KnownCompanyStatus | (string & {})` achieve?**  
   _Concise:_ Preserves IDE autocomplete for known statuses while allowing unexpected values from future CSVs without failing compilation.  
   _File:_ `src/types/company.ts`.
9. **Why enable `noUncheckedIndexedAccess` in `tsconfig.app.json`?**  
   _Concise:_ Forces explicit handling of `undefined` when indexing arrays/maps, preventing runtime `TypeError`s.  
   _File:_ `tsconfig.app.json`.
10. **Why avoid `any` across the codebase?**  
    _Concise:_ Enforced by `@typescript-eslint/no-explicit-any: error` so schema changes fail at compile time instead of production.  
    _File:_ `eslint.config.js`.
11. **How are `readonly` properties used?**  
    _Concise:_ Prevents accidental mutation of loaded company records, search results, and filter state.  
    _File:_ `src/types/company.ts`, `src/lib/search/searchTypes.ts`.
12. **How are unknown caught errors typed?**  
    _Concise:_ `catch (err: unknown)` narrowed with `err instanceof Error`.  
    _File:_ `src/hooks/useCompanies.ts`, `src/components/export/ExportMenu.tsx`.

## Search Engine (13–18)

13. **Why not rely on Fuse.js alone?**  
    _Concise:_ Fuzzy scoring can rank weak hits above exact CIN or exact name matches. The hybrid pipeline runs deterministic tiers first.  
    _File:_ `src/lib/search/searchEngine.ts`.
14. **How do you prevent ordinary words from triggering CIN search?**  
    _Concise:_ `isLikelyCinQuery` requires length `>= 3`, no spaces, alphanumeric only, and at least one digit.  
    _File:_ `src/lib/search/searchNormalizer.ts`.
15. **How do you handle `Pvt. Ltd.` vs `Private Limited`?**  
    _Concise:_ Normalized to `pvt ltd` in a derived canonical key only; displayed company names are never modified.  
    _File:_ `src/lib/search/searchNormalizer.ts`.
16. **How is the 9-tier ranking hierarchy ordered?**  
    _Concise:_ `exact-cin` → `exact-current-name` → `exact-former-name` → `current-name-prefix` → `former-name-prefix` → `current-name-partial` → `former-name-partial` → `current-name-fuzzy` → `former-name-fuzzy`.  
    _File:_ `src/lib/search/searchRanking.ts`.
17. **Why disable fuzzy search for queries shorter than 3 characters?**  
    _Concise:_ Prevents 1–2 character queries from flooding results with unrelated false positives.  
    _File:_ `src/lib/search/searchMatcher.ts`.
18. **How do you handle duplicate company names in search?**  
    _Concise:_ Deduplicate strictly by `company_number`, keeping distinct CINs separate (e.g., all 3 `Chandika Textiles Private Limited` rows).  
    _File:_ `src/lib/search/searchRanking.ts`.

## Data Processing (19–24)

19. **Why use PapaParse instead of `line.split(',')`?**  
    _Concise:_ Handles quoted commas, escaped double quotes (`""`), embedded newlines, and BOM safely per RFC 4180.  
    _File:_ `src/data/companyParser.ts`.
20. **Why set `dynamicTyping: false` in PapaParse?**  
    _Concise:_ Prevents silent coercion of identifiers, leading zeros, or large integers before explicit validation.  
    _File:_ `src/data/companyParser.ts`.
21. **How are validation findings categorized?**  
    _Concise:_ `error` (missing required fields, invalid dates/numbers, duplicate CIN), `warning` (duplicate names, precision risk), `info` (shared `old_name`, cross-company name overlap).  
    _File:_ `src/data/companyValidator.ts`.
22. **How do you validate ISO dates without timezone drift?**  
    _Concise:_ Regex match `YYYY-MM-DD`, construct `Date.UTC(y, m - 1, d)`, and verify components roundtrip.  
    _File:_ `src/data/companyNormalizer.ts`.
23. **How does caching work in `companyDataService.ts`?**  
    _Concise:_ Single-flight module-level promise cache; cleared on failure so **Retry** works.  
    _File:_ `src/data/companyDataService.ts`.
24. **How does CSV export mitigate formula injection?**  
    _Concise:_ Prefixes `'` on text cells starting with `=`, `+`, `-`, `@`, tab, or CR, while leaving valid numeric strings untouched.  
    _File:_ `src/lib/exportCsv.ts`.

## Engineering (25–30)

25. **Why combine filters on top of search results instead of filtering first?**  
    _Concise:_ Avoids rebuilding the Fuse.js index when filters change and guarantees Stage 3 ranking order stays intact.  
    _File:_ `src/lib/filters/companyFilters.ts`.
26. **Why add a UTF-8 BOM (`\uFEFF`) to exported CSVs?**  
    _Concise:_ Ensures Microsoft Excel opens UTF-8 characters (like `₹` or accented letters) without mojibake.  
    _File:_ `src/lib/exportCsv.ts`.
27. **Why revoke the Blob object URL in a `finally` block?**  
    _Concise:_ Prevents memory leaks after triggering browser downloads.  
    _File:_ `src/lib/exportCsv.ts`.
28. **How are production headers and SPA routing configured?**  
    _Concise:_ `vercel.json` rewrites non-asset routes to `/index.html`, sets `text/csv; charset=utf-8` on `/companies.csv`, and adds `X-Content-Type-Options: nosniff`.  
    _File:_ `vercel.json`.
29. **What CI checks run on GitHub?**  
    _Concise:_ `npm ci`, `npm run lint`, `npm run typecheck`, `npm run test`, and `npm run build` on Node 22.  
    _File:_ `.github/workflows/ci.yml`.
30. **What is a real security trade-off of a static client-side app?**  
    _Concise:_ `public/companies.csv` is publicly downloadable by design — suitable only for non-sensitive/fictional datasets.  
    _File:_ `README.md`.
