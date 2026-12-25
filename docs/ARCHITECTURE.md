# FileSure Company Search — Architecture & Data Flow

This document describes the **actual** client-side architecture of FileSure Company Search.

## End-to-End Data Flow

```mermaid
flowchart LR
  CSV["public/companies.csv (600 rows)"] --> Fetch["companyDataService.ts (fetch + cache)"]
  Fetch --> Parse["companyParser.ts (PapaParse RFC 4180)"]
  Parse --> Validate["companyValidator.ts (error / warning / info)"]
  Validate --> HookData["useCompanies.ts (React state)"]
  HookData --> Index["createCompanySearchIndex() (memoized Fuse.js + normalized keys)"]
  Index --> Search["useCompanySearch.ts (220ms debounce)"]
  Search --> Filter["filterSearchResults() (AND logic, preserves ranking)"]
  Filter --> UI["CompanyResultCard / SearchResults"]
  HookData --> FilterAll["matchesCompanyFilters() (filtered all)"]
  HookData --> Export["exportCsv.ts (raw records + formula guard + BOM)"]
  FilterAll --> Export
  Filter --> Export
```

## Module Responsibilities

| Stage                          | Module                                                 | Responsibility                                                                                                                                                                                                                                                               |
| ------------------------------ | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1. Data Entry**              | `src/data/companyDataService.ts`                       | Fetches `/companies.csv` with single-flight promise caching; clears cache on failure so retries succeed.                                                                                                                                                                     |
| **2. CSV Parsing**             | `src/data/companyParser.ts`                            | Parses RFC 4180 CSV via PapaParse (`dynamicTyping: false`, `skipEmptyLines: 'greedy'`), flags missing/unexpected headers and malformed rows.                                                                                                                                 |
| **3. Normalization**           | `src/data/companyNormalizer.ts`                        | Trims whitespace, maps empty strings to `null`, validates ISO dates (`YYYY-MM-DD`), checks `Number.isSafeInteger`.                                                                                                                                                           |
| **4. Validation**              | `src/data/companyValidator.ts`                         | Separates `error`, `warning`, and `info` issues. Retains duplicate current names (132 groups) and flags duplicate CINs (0 in current dataset).                                                                                                                               |
| **5. React Data Hook**         | `src/hooks/useCompanies.ts`                            | Exposes `companies`, `metadata`, `validation`, `isLoading`, `error`, and `reload` with unmount safety.                                                                                                                                                                       |
| **6. Search Index & Pipeline** | `src/lib/search/*`                                     | Pre-normalizes CIN (`normalizeCin`) and names (`normalizeSearchText` + legal suffix normalization), runs deterministic CIN/name/prefix/partial matching + Fuse.js fuzzy matching (`threshold: 0.38`), ranks via 9-tier hierarchy, deduplicates strictly by `company_number`. |
| **7. Filtering**               | `src/lib/filters/*` & `src/hooks/useCompanyFilters.ts` | Dynamically derives sorted state/status options from loaded companies; applies AND logic on top of search results without rebuilding the search index or altering ranking.                                                                                                   |
| **8. Presentation**            | `src/components/*`                                     | `SearchBar`, `FilterPanel`, `ActiveFilterChips`, `ExportMenu`, `SearchResults`, `CompanyResultCard`, `CompanyStatusBadge`, `CopyCinButton`.                                                                                                                                  |
| **9. CSV Export**              | `src/lib/exportCsv.ts`                                 | Serializes `company.raw` via PapaParse `unparse`, adds UTF-8 BOM, mitigates formula injection (`sanitizeCsvCell`), triggers Blob download and revokes URL.                                                                                                                   |

## Error Handling Boundaries

- **Network / HTTP error:** `loadCompanyDataset` clears its cache and throws a descriptive message (`HTTP <status>`); `App.tsx` renders an alert with a **Retry** button.
- **Malformed CSV / invalid headers:** Captured as structured `ValidationIssue` entries or thrown before rendering partial corrupt data.
- **Empty search / filtered empty state:** Distinguished explicitly with `Clear filters` (preserves query) and `Clear search`.
- **Clipboard failure:** `CopyCinButton` catches rejections and shows `Failed` instead of false `Copied`.
- **Empty export:** Disabled inside `ExportMenu` so empty files are never downloaded accidentally.
