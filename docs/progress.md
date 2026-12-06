# Progress

## Phase 0 — Foundation

- Researched: Mapped public pages, competitor prices, and database options were already recorded in the implementation spec. No new product research in this phase. Node 24.22.1 `node:sqlite` was checked locally: `SELECT 1` returns `{ ok: 1 }` and `PRAGMA foreign_keys` returns 1.
- Implemented: Next.js app in the existing repo, shadcn/ui, SQLite connection, home page, environment example, gitignore, MIT license, architecture, implementation plan, and the four research notes.
- Files: `package.json`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/lib/db/index.ts`, `src/lib/db/connection.ts`, `src/lib/config.ts`, `src/types/node-sqlite.d.ts`, `.env.example`, `.gitignore`, `LICENSE`, `README.md`, `docs/architecture.md`, `docs/implementation_plan.md`, `research/mapped_product_analysis.md`, `research/competitor_comparison.md`, `research/open_source_tool_comparison.md`, `research/founder_email_methodology.md`.
- Tests: `npm run lint`. `npm run build`. Dev server `GET /` on http://localhost:3000.
- Results: Lint passed. Production build passed. The home route is dynamic. The response was HTTP 200, title `Aagaz — Startup Outreach`, and the page text was `SELECT 1 succeeded. Foreign keys are on.`
- Problems: `@types/node` 24.19.4 does not include `node:sqlite` types. A local declaration covers the methods we use. `server-only` throws outside Next's server condition, so scripts import `connection.ts` while app code imports `index.ts`.
- Decisions: Raw SQL instead of Drizzle RC. shadcn `base-nova`, which is what the current CLI installs. `--no-cache-components` was accepted. The home page awaits `connection()` before reading SQLite.
- Next: Phase 1 schema and seed, done in the same session.

## Phase 1 — Schema and seed path

- Researched: `csv-parse` sync API with `info: true` for row numbers. No new external research.
- Implemented: `schema.sql`, CSV read, normalize, dedupe, validate, transactional seed and reset, quality report, fictional fixture CSVs, and Vitest coverage of the required cases.
- Files: `src/lib/db/schema.sql`, `src/lib/db/seed.ts`, `src/lib/db/report.ts`, `src/lib/ingest/*`, `scripts/db-seed.ts`, `scripts/db-reset.ts`, `scripts/data-report.ts`, `tests/unit/foundation.test.ts`, `tests/fixtures/`, `data/*.csv`, `data/quality_report.json`.
- Tests: `npm test` (Vitest 5.1.2). `npm run db:reset`. `npm run db:seed`. `npm run data:report`.
- Results: 16 tests passed, 0 failed. Reset and seed each reported 2 startups, 3 founders, and 10 evidence rows. The northwind domain was normalized from `www.Northwind.example` to `northwind.example`. The quality report matches those counts: 3 unknown confidences, 3 `email_type` none, 100% required-evidence coverage. The report's database path is `data/aagaz.db`.
- Problems: None open. The CSV in `data/` is still the fictional fixture. That is intentional until Phase 2.
- Decisions: Validation runs before any write, so a bad file does not open a transaction. Reset deletes profile and outreach. Seed keeps them, and deletes outreach only for founders removed from the file. Evidence is replaced on each load. `evidence` has no foreign key because it points at two tables; the loader checks the ids.
- Next: Phase 2. Replace the fixture with sourced Indian startups.

## Phase 2 — Dataset

- Researched: Official about, leadership, and team pages. Reads were on 7 December 2026.
- Implemented: Replaced the fixture in `data/` with 15 companies and 34 named people. Each kept fact has a source URL.
- Files: `data/startups.csv`, `data/founders.csv`, `data/sources.csv`, `data/quality_report.json`, `data/QUALITY.md`, `scripts/write_phase2_dataset.py`, `research/founder_email_methodology.md`, `README.md`.
- Tests: `npm test` still 16 passed. `npm run db:reset` loaded 15 startups, 34 founders, and 114 evidence rows.
- Results: `npm run data:report` shows 0 confirmed emails, 34 unknown contacts, and 100% required-evidence coverage. The sample is under the 30-company floor.
- Problems: Razorpay's about page gives a Bengaluru headquarters and does not name the founders, so Razorpay is not in the sample. Groww, CRED, Khatabook, ToolJet, Orange Health, Porter, and BharatPe also loaded without a founder name. BrowserStack names two founders, and the India lines on that page are an award and a report, not an office.
- Decisions: Titles are copied from the page. Setu's three people stay CRO, CPO, and CTO.
- Next: Add companies only when a page names a person and states an India office or headquarters.

Versions recorded at the end of this session: Node 24.22.1, Next.js 16.5.0, React 19.3.1, TypeScript 5.9.3.
