# Aagaz

A local, single-user tool for researching Indian startup founders and preparing outreach. Phase 0–6 are in place: profile through outreach tracker with simulation-first send guard. `OUTREACH_MODE=simulation` is the default; SMTP is optional and only delivers to `ALLOWED_TEST_EMAIL`. Polish and submission pack are later phases.

The files in `data/` are a sourced sample of 24 Indian technology companies, read from their own sites on 7 December 2026. See `data/QUALITY.md`. The fictional loader fixture remains in `tests/fixtures/` and is what `npm test` uses.

## Requirements

- Node.js 24. This project was built on 24.22.1.
- npm

## Setup

```bash
npm install
copy .env.example .env
npm run db:reset
npm run dev
```

Open http://localhost:3000. The home page runs `SELECT 1` and reports whether foreign keys are on.

`OUTREACH_MODE` must be `simulation` or `smtp`. The default is `simulation`. No email is sent in this phase.

## Commands

- `npm run dev` starts the app.
- `npm test` runs Vitest.
- `npm run lint` runs ESLint.
- `npm run db:seed` validates `data/*.csv` and upserts startups, founders, and evidence. It keeps the local profile and outreach for founders that are still in the file.
- `npm run db:reset` deletes profile, outreach, and directory rows, then loads `data/*.csv` again.
- `npm run data:report` writes `data/quality_report.json` from the database.
- `npm run matching:examples` prints two scorer examples for `docs/matching_methodology.md`.

Routes: `/profile`, `/discover`, `/founders/[id]`, `/outreach`, `/outreach/[id]`.

Tests use temporary databases. They do not reset `data/aagaz.db`.

## Database

SQLite lives at `data/aagaz.db` unless `DATABASE_PATH` says otherwise. The file is gitignored. Delete it if you need a completely fresh file after a schema change. `npm run db:reset` clears rows. It does not drop tables.

## Docs

- `docs/architecture.md`
- `docs/implementation_plan.md`
- `docs/progress.md`
- `research/`

The assignment brief stays in the repository as `Proofr _ Tech Internship Assignment Brief.docx`.
