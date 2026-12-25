# FileSure Company Search

> Find the right company. Even when you don't know its exact name.

FileSure Company Search is a client-side web application for discovering Indian companies across a dataset of **600 fictional company records**. It is being built iteratively in well-scoped stages so users can eventually locate companies by current name, former name, Corporate Identification Number (CIN), partial terms, or misspelled queries, filter by state and company status, and export matched results to CSV.

> **Current status:** Stage 1 (Project Foundation & Development Setup) is complete. Dataset integration, search, filtering, and CSV export are planned for subsequent stages and are **not yet implemented**.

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

## Dataset

The supplied **fictional** Indian company dataset is stored unmodified at:

```text
public/companies.csv
```

- **Records:** 600 companies (601 lines including header)
- **Columns:** `company_number`, `name`, `old_name`, `state`, `incorporated`, `status`, `paid_up_capital_inr`
- **Preservation:** Original values, duplicate company names (different CINs), former names, and formatting are preserved verbatim.
- **Integration plan:** Starting in Stage 2, the app will load and validate `public/companies.csv` client-side from the static `public/` directory. In Stage 1, the CSV is stored and typed but not yet loaded at runtime.

---

## Development Roadmap

1. **Project foundation** _(Complete)_ — repository setup, tooling, design tokens, dataset preservation, types, and application shell.
2. **Dataset integration and validation** _(Next)_ — client-side CSV loading, parsing, and runtime schema validation.
3. **Smart company search** _(Planned)_ — Fuse.js fuzzy search across current name, former name, and CIN.
4. **State and status filters** _(Planned)_ — multi-facet filtering across states and statuses.
5. **Responsive user interface** _(Planned)_ — polished desktop, tablet, and mobile search/results views.
6. **CSV export** _(Planned)_ — download filtered/matched results preserving all original columns.
7. **Testing and quality assurance** _(Planned)_ — automated tests for parsing, search, filtering, and export.
8. **Deployment and submission preparation** _(Planned)_ — final production polish and deployment.
