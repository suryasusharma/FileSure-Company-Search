# FileSure Company Search

> Find the right company. Even when you don't know its exact name.

FileSure Company Search is a client-side web application for discovering Indian companies across a dataset of **600 fictional company records**. It is being built iteratively in well-scoped stages so users can eventually locate companies by current name, former name, Corporate Identification Number (CIN), partial terms, or misspelled queries, filter by state and company status, and export matched results to CSV.

> **Current status:** Stage 2 (Dataset Integration, CSV Processing & Data Validation) is complete. Search, filtering, and CSV export are planned for subsequent stages and are **not yet implemented**.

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

## Development Roadmap

1. **Project foundation** _(Complete)_ — repository setup, tooling, design tokens, dataset preservation, types, and application shell.
2. **Dataset integration and validation** _(Complete)_ — PapaParse CSV loading, normalization, runtime validation report, `useCompanies` hook, UI summary states, and automated Vitest tests.
3. **Smart company search** _(Next)_ — Fuse.js fuzzy search across current name, former name, and CIN.
4. **State and status filters** _(Planned)_ — multi-facet filtering across states and statuses.
5. **Responsive user interface** _(Planned)_ — polished desktop, tablet, and mobile search/results views.
6. **CSV export** _(Planned)_ — download filtered/matched results preserving all original columns.
7. **Testing and quality assurance** _(Planned)_ — automated tests for parsing, search, filtering, and export.
8. **Deployment and submission preparation** _(Planned)_ — final production polish and deployment.
