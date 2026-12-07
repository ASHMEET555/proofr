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

## Phase 3 — Profile

CV upload (`unpdf`, `mammoth`, `.txt`), section parser, `/profile`, APIs `POST /api/profile/cv`, `PUT /api/profile`, sample loader `data/samples/ananya-rao/cv.txt`.

## Phase 4 — Discovery

Weighted scorer, `/discover` filters, founder links, `npm run matching:examples`, `docs/matching_methodology.md` with script-generated examples.

## Phase 5 — Founder profiles and email generation

- Researched: Existing scorer, schema, and assignment brief email rules only.
- Implemented: `/founders/[id]`, `/outreach/[id]`, `src/lib/email/*`, `src/lib/outreach/repository.ts`, `POST /api/outreach`, `PATCH /api/outreach/[id]`, grounding checks, overlap/conservative templates, deterministic regeneration.
- Files: `src/app/founders/[id]/page.tsx`, `src/app/outreach/[id]/page.tsx`, `src/app/api/outreach/**`, `src/lib/founders/*`, `src/components/draft-email-button.tsx`, `src/components/outreach-editor.tsx`, `tests/unit/email.test.ts`, `tests/unit/email-grounding.test.ts`, `tests/unit/outreach-api.test.ts`.
- Tests: `npm test` 29 passed. `npm run lint` and `npm run build` pass after Phase 5.
- Results: End-to-end path Discover → founder → draft → edit/save/regenerate/mark ready works locally. No send route. Phase 0–1 gates still pass on temp DB in Vitest.
- Problems: Phase 2 still 24 startups (below 30). No committed PDF fixture for Ananya. Dataset has 0 hiring notes so hiring overlap is untested on real rows.
- Decisions: One outreach row per founder (upsert). Manual edits skip re-grounding. `test_sent` blocked on PATCH. Match scoring reused via `scoreStartupDetailed`.
- Next: Phase 7 polish and Playwright.

## Phase 6 — Outreach tracker and send guard

- Researched: Assignment send-safety rules and existing outreach schema only.
- Implemented: `/outreach` tracker, status transitions, `src/lib/outreach/guard.ts`, `send.ts`, `POST /api/outreach/[id]/send`, editor approve/simulate send, notes and follow-up persistence, nodemailer optional SMTP with injected transport in tests.
- Files: `src/app/outreach/page.tsx`, `src/app/api/outreach/[id]/send/route.ts`, `src/components/outreach-tracker.tsx`, `tests/unit/outreach-guard.test.ts`, `tests/unit/outreach-send.test.ts`.
- Tests: `npm test` 43 passed after Phase 6. Guard and send integration tests use temp SQLite DBs.
- Results: Simulation default updates `test_sent` without transport. Founder `requestedTo` returns forbidden and keeps status. SMTP success/failure paths tested with fake transport.
- Problems: Phase 2 still 24 startups. Playwright browsers not installed for browser e2e.
- Decisions: `test_sent` only via send route. Approve requires `ready` first. One outreach row per founder unchanged.
- Next: Phase 7 dashboard polish and e2e documentation.

## Phase 7 — Polish, dashboard, data quality, Playwright

- Implemented: Overview dashboard from SQLite, `/data-quality`, AppNav, Playwright e2e, Ananya PDF via pdf-lib, six more sourced companies (30 total).
- Files: `src/app/page.tsx`, `src/app/data-quality/page.tsx`, `src/components/app-nav.tsx`, `tests/e2e/outreach.spec.ts`, `playwright.config.ts`, `scripts/append_phase7_startups.py`.
- Tests: unit suite plus `npm run test:e2e`.
- Problems: Hiring notes still 0. Individual profile facts still not edited in the UI.
- Next: Phase 8 docs.

## Phase 8 — Submission pack

- Implemented: `docs/methodology.md` (nine headings), `docs/cost_analysis.md`, `docs/walkthrough.md`, `docs/e2e_validation.md`, README rewrite.
- Google Doc was not created from this environment.

## Phase 2 — Dataset

- Researched: Official about, leadership, team, and contact pages, read on 7 December 2026 with Exa page reads and direct fetches. Company directories and news were not used as facts.
- Implemented: Replaced the fixture in `data/` with 24 companies and 51 named people. Two published role inboxes were stored and checked for MX.
- Files: `data/startups.csv`, `data/founders.csv`, `data/sources.csv`, `data/quality_report.json`, `data/QUALITY.md`, `scripts/write_phase2_dataset.py`, `research/founder_email_methodology.md`, `README.md`.
- Tests: `npm test` 16 passed. `npm run lint` passed. `npm run build` passed. `npm run db:reset` loaded 24 startups, 51 founders, and 177 evidence rows. Profile and outreach were empty before the reset.
- Results: Quality report shows 2 publicly confirmed role emails, 0 personal emails, 0 inferred emails, 49 unknown contacts, 0 hiring notes, and 100% required-evidence coverage. The database names are ACKO, Chargebee, CleverTap, Coverfox, Decentro, EnKash, FYERS, Gupshup, Hasura, Innovaccer, Masai, PhonePe, Postman, Practo, Sarvam AI, Scaler, Setu, Skyroot, Unacademy, Upstox, Whatfix, Yellow.ai, Zerodha, and Zoho.
- Problems: Historical 24-company sample; later expanded to 30 (see Phase 7). Remaining exclusions still apply. Razorpay, Groww, CRED, Paytm, Policybazaar, Khatabook, ToolJet, Orange Health, Porter, and BharatPe loaded without a named founder. BrowserStack names founders and does not state an India office. Meesho, Shiprocket, Ather, Hevo, Darwinbox, and MoEngage did not return a usable page.
- Decisions: A missing name or a missing India office meant the company was skipped. Setu's people keep the CRO, CPO, and CTO titles from the team page. MX existence was not treated as proof a mailbox works.
- Next: Phase 3 can start on this sample. More companies can be added only from pages that name a person and an India office.

Versions recorded at the end of this session: Node 24.22.1, Next.js 16.5.0, React 19.3.1, TypeScript 5.9.3.

## Phase 7 — Product polish and E2E

- Dataset: 30 startups, 61 founders, 237 evidence (`npm run data:report`). Added Cashfree, Kissflow, Dukaan, InMobi, Freshworks, Delhivery from official pages.
- UI: global nav, dashboard from SQLite, `/data-quality` live stats, screenshots in `docs/assets/`.
- Tests: Vitest 45 passed. Lint passed after ignoring Playwright output dirs. Playwright `tests/e2e/outreach.spec.ts` **1 passed** on Chromium against `data/e2e.db`. Founder `requestedTo` send returns 403; PATCH `test_sent` returns 400.
- Known gaps: hiring notes still 0; profile facts not individually deleted in UI; Google Doc not published; code not pushed.

## Phase 8 — Submission documentation

- `docs/methodology.md` (nine required headings), `docs/cost_analysis.md`, `docs/walkthrough.md`, `docs/e2e_validation.md`, README workflow and screenshot links.
- Manual remaining: git commit/push if authorized, paste methodology into Google Docs, Tally form https://tally.so/r/KplXXz.
