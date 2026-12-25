# FileSure Company Search

> Find the right company. Even when you don't know its exact name.

FileSure Company Search is a client-side web application for discovering Indian companies across a dataset of **600 fictional company records**. It is being built iteratively in well-scoped stages so users can eventually locate companies by current name, former name, Corporate Identification Number (CIN), partial terms, or misspelled queries, filter by state and company status, and export matched results to CSV.

> **Current status:** Stage 7 (Production Deployment, Optimization & Launch Readiness) configuration is complete. Connect the GitHub repository to Vercel to publish the live public URL.

---

## Technology Stack

- **React 19** — UI library
- **TypeScript 5.9** — strict static typing
- **Vite 8** — development server and production bundler
- **Tailwind CSS 4** (`@tailwindcss/vite`) — utility-first styling and design tokens
- **Lucide React** — icon library
- **ESLint 10** + **typescript-eslint** — strict linting
- **Prettier 3** — consistent code formatting

The application is strictly client-side with no backend, database, authentication, or paid external services.

---

## Getting Started

### Prerequisites

- **Node.js** 20+ (developed with v24.15.0)
- **npm** 10+ (developed with 11.12.1)

### Installation & Development

```bash
# Install dependencies
npm install

# Start the local development server
npm run dev
```

### Available Scripts

| Command                | Description                                                                   |
| ---------------------- | ----------------------------------------------------------------------------- |
| `npm run dev`          | Start the Vite development server                                             |
| `npm run build`        | Run TypeScript project build checks and create a production bundle in `dist/` |
| `npm run typecheck`    | Type-check all source and config files without emitting output                |
| `npm run preview`      | Preview the production build locally                                          |
| `npm run lint`         | Run ESLint across the repository                                              |
| `npm run format`       | Format supported files with Prettier                                          |
| `npm run format:check` | Verify formatting without modifying files                                     |

---

## Project Structure

```text
FileSure-Company-Search/
├── public/
│   ├── companies.csv         # Original unmodified 600-record fictional dataset
│   └── favicon.svg           # FileSure brand mark
├── src/
│   ├── components/
│   │   └── layout/           # AppLayout, Navbar, and Footer shell components
│   ├── styles/
│   │   └── index.css         # Tailwind v4 entry and FileSure design tokens
│   ├── types/
│   │   └── company.ts        # Authoritative Company CSV & domain types
│   ├── App.tsx               # Initial Stage 1 application shell
│   └── main.tsx              # Application entry point
├── eslint.config.js          # Flat ESLint configuration
├── index.html                # Document shell and font loading
├── package.json              # Scripts and dependencies
├── tsconfig.json             # TypeScript project references
├── tsconfig.app.json         # Strict app TypeScript config
├── tsconfig.node.json        # Strict Vite config TypeScript config
└── vite.config.ts            # Vite + React + Tailwind plugin config
```

Additional feature directories (`src/components/search/`, `src/components/filters/`, `src/components/company/`, `src/components/common/`, `src/data/`, `src/hooks/`, `src/lib/`, and `tests/`) will be populated as those stages are implemented.

---

## Dataset Integration & Data Validation

The supplied **fictional** Indian company dataset (not live Ministry of Corporate Affairs data) is stored unmodified at:

```text
public/companies.csv
```

### Runtime Loading & Parsing

- **Loader:** `src/data/companyDataService.ts` fetches `/companies.csv` asynchronously with single-flight in-memory promise caching so repeated mounts/renders never duplicate requests or parsing.
- **Parser:** `src/data/companyParser.ts` uses **PapaParse** (RFC 4180) to handle quoted fields containing commas, escaped quotation marks, empty cells, UTF-8/BOM text, header mapping, missing/unexpected headers, and malformed rows.
- **Normalization:** `src/data/companyNormalizer.ts` trims whitespace, collapses repeated whitespace for derived comparison keys, converts empty optional values to `null`, validates ISO dates (`YYYY-MM-DD`), and safely parses integers with precision-risk detection. Original company names, legal suffixes, and CINs are never overwritten.
- **TypeScript model:** `src/types/company.ts` defines `CompanyCsvRow` (exact raw CSV strings) and `Company` (typed domain object preserving `raw`).
- **Validation report:** `src/data/companyValidator.ts` separates critical `error`, `warning`, and `info` findings without silently dropping duplicate company names or optional fields.
- **React integration:** `src/hooks/useCompanies.ts` exposes `companies`, `metadata`, `validation`, `isLoading`, `error`, and `reload` with unmount safety.

### Verified Dataset Statistics (`public/companies.csv`)

- **Total records:** 600 (600 valid, 0 invalid)
- **Columns (7):** `company_number`, `name`, `old_name`, `state`, `incorporated`, `status`, `paid_up_capital_inr`
- **Distinct states:** 10
- **Distinct statuses:** 4 (`Active`: 339, `Amalgamated`: 91, `Strike Off`: 85, `Under Liquidation`: 85)
- **Records with former names (`old_name`):** 90 (510 missing/empty — valid optional field)
- **Duplicate `company_number`:** 0
- **Duplicate current `name`:** 132 distinct names shared across multiple CINs (retained intentionally as warnings)
- **Informational notes:** 4 `old_name` values shared by 2 companies; 29 distinct `old_name` values also appear verbatim as another company's current `name`.

### Running Tests

```bash
npm run test
```

---

## Intelligent Search Engine

FileSure uses a deterministic hybrid search pipeline in `src/lib/search/` combining exact/partial matching with **Fuse.js** for typo tolerance (using the fictional 600-record dataset — not live government records):

- **Searchable fields:** `company_number` (CIN), `name` (current registered name), and `old_name` (former company name).
- **Normalization (`searchNormalizer.ts`):** Separate CIN normalization (uppercase, whitespace-trimmed, no characters removed) and name normalization (lowercase, punctuation stripped, canonical legal suffixes `PRIVATE LIMITED` / `PVT LTD` / `LIMITED` mapped only in derived keys). Displayed original names are never modified.
- **CIN matching (`cinMatcher.ts`):** Dedicated exact and partial CIN matching; ordinary name queries are never mistaken for CINs.
- **Ranking hierarchy (`searchRanking.ts`):**
  1. Exact CIN
  2. Exact current company name
  3. Exact former company name
  4. Current company-name prefix
  5. Former company-name prefix
  6. Strong current-name partial / partial CIN
  7. Strong former-name partial
  8. Current-name fuzzy match (Fuse.js)
  9. Former-name fuzzy match (Fuse.js)
     Ties break deterministically by internal relevance score, then `company_number` ascending.
- **Fuzzy configuration (`searchMatcher.ts`):** Fuse.js with `threshold: 0.38`, `ignoreLocation: true`, `minMatchCharLength: 3`, weighted `normalizedName` (0.65) and `normalizedOldName` (0.35). Disabled on queries shorter than 3 characters to prevent noisy false positives.
- **Duplicate handling:** Results are deduplicated only by `company_number`. Companies sharing identical current or former names remain separate and distinguishable via CIN, state, incorporation date, and status.
- **Match explanations:** Every result includes `matchType`, `matchedField`, `matchedValue`, and a concise human-readable explanation.

---

## Advanced Filtering

FileSure provides dynamic **State** and **Company Status** filtering under `src/lib/filters/` and `src/components/filters/`:

- **Dynamic options (`filterOptions.ts`):** States and statuses are derived at runtime from the loaded dataset (trimmed, deduplicated, empty values excluded, sorted alphabetically).
- **Combined AND logic (`companyFilters.ts`):** Selecting both a state and a status returns only companies matching both conditions.
- **Search + filter composition:** Filters always run on top of Stage 3 `CompanySearchResult[]` without rebuilding the search index, mutating company records, or altering ranking order / match explanations.
- **Active filter chips (`ActiveFilterChips.tsx`):** Every active filter appears as a removable chip; removing one leaves the other active and preserves the current search query.
- **Clear-all behavior (`ClearFiltersButton.tsx`):** Resets state and status filters without erasing the search input.
- **Responsive layout (`FilterPanel.tsx`):** Compact sidebar on desktop (`lg:col-span-3`) and collapsible toggle panel on tablet/mobile.
- **Result counts & empty states:** Distinguishes between zero search matches and zero results remaining after filtering (with a direct `Clear filters` action in the latter case).

---

## CSV Export

FileSure provides client-side CSV export via `src/lib/exportCsv.ts` and `src/components/export/ExportMenu.tsx`:

- **Three export scopes:**
  - **Export all companies** (`filesure-all-companies-YYYY-MM-DD.csv`) — full loaded dataset.
  - **Export filtered companies** (`filesure-filtered-companies-YYYY-MM-DD.csv`) — records matching active state/status filters.
  - **Export current search results** (`filesure-search-results-YYYY-MM-DD.csv`) — currently visible results respecting query, ranking, and filters.
- **Data integrity:** Exports from `company.raw` using **PapaParse** (`unparse`) so all original columns and blank values are preserved verbatim.
- **Encoding:** UTF-8 with BOM (`\uFEFF`) for Excel compatibility.
- **Formula-injection mitigation:** Prefixing `'` on untrusted text cells starting with `=`, `+`, `-`, `@`, tab, or CR, while leaving legitimate numeric values untouched.

---

## Production Deployment

The app is configured for zero-backend static hosting on **Vercel** (`vercel.json`):

- **Framework preset:** Vite
- **Build command:** `npm run build`
- **Output directory:** `dist`
- **SPA routing:** Non-asset routes rewrite to `/index.html`, while `/assets/*`, `/companies.csv`, and `/favicon.svg` are served directly.
- **Security headers:** `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and UTF-8 `text/csv` headers on `/companies.csv`.
- **CI verification:** `.github/workflows/ci.yml` runs `lint`, `typecheck`, `test`, and `build` on every push and pull request to `main`.
- **Client-side data notice:** Because this is a static client-side app with no backend, `public/companies.csv` (a fictional 600-record dataset) is publicly served with the frontend bundle. Do not place sensitive or private records in `public/`.

### Deploying to Vercel

1. Sign in to [Vercel](https://vercel.com) and import `https://github.com/suryasusharma/FileSure-Company-Search`.
2. Vercel automatically detects `vercel.json` (`vite`, `npm run build`, `dist`).
3. Deploy from the `main` branch. Subsequent pushes to `main` trigger automatic deployments.

---

## Development Roadmap

1. **Project foundation** _(Complete)_ — repository setup, tooling, design tokens, dataset preservation, types, and application shell.
2. **Dataset integration and validation** _(Complete)_ — PapaParse CSV loading, normalization, runtime validation report, `useCompanies` hook, UI summary states, and automated Vitest tests.
3. **Smart company search** _(Complete)_ — hybrid deterministic + Fuse.js search across current name, former name, and CIN with explainable ranking.
4. **State and status filters** _(Complete)_ — dynamic state and status filters, AND-logic composition, active chips, clear-all, and mobile collapsible panel.
5. **Responsive user interface** _(Complete)_ — polished `CompanyResultCard` with INR paid-up capital formatting, `CompanyStatusBadge`, keyboard-accessible `CopyCinButton`, expandable `"Why this result?"` details, and refined empty states.
6. **CSV export** _(Complete)_ — three export scopes, UTF-8 BOM, PapaParse RFC 4180 serialization, formula-injection protection, and automated roundtrip tests.
7. **Production deployment & readiness** _(Configured — awaiting Vercel authorization)_ — `vercel.json`, SEO/Open Graph metadata, security headers, and GitHub Actions CI.
8. **Final submission preparation** _(Next)_ — live-URL verification and submission polish.
