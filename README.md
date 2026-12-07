# Aagaz

Local, single-user desk for sourced Indian startup founders, ranked matches, and fact-grounded outreach drafts. Founder inboxes cannot be emailed. Default send mode is simulation.

Ananya Rao is a **fictional** demo profile.

## Problem

Students and early-career engineers need named people at Indian technology companies and a reason to write — without buying a prospecting suite or sending unsolicited mail from an agent.

## Features

- CSV-backed directory with evidence URLs
- CV upload (PDF/DOCX/TXT) and editable preferences
- Weighted discovery and founder pages
- Overlap / conservative email templates with grounding
- Outreach tracker, notes, follow-ups
- Simulation send; optional SMTP only to `ALLOWED_TEST_EMAIL`

## Workflow

`/profile` (load sample) → `/discover` → `/founders/[id]` → draft → `/outreach/[id]` (ready → approve → simulate) → `/outreach` → `/data-quality`

## Screenshots

Captured from the running app during `npm run test:e2e` (7 December 2026):

- [Dashboard](docs/assets/dashboard.png)
- [Profile](docs/assets/profile.png)
- [Discover](docs/assets/discover.png)
- [Founder](docs/assets/founder.png)
- [Email editor](docs/assets/email-editor.png)
- [Outreach tracker](docs/assets/outreach.png)
- [Data quality](docs/assets/data-quality.png)

## Stack

Next.js 16.5, React 19, TypeScript, Tailwind 4, shadcn/ui, Node `node:sqlite`, Vitest, Playwright.

## Architecture

See `docs/architecture.md`. SQLite file is gitignored. App Router server code reads the database after `connection()`.

## Layout

```
src/app          routes and APIs
src/lib          ingest, profile, matching, email, outreach
data             CSVs, quality report, samples
docs             methodology, cost, walkthrough, e2e
tests/unit       Vitest
tests/e2e        Playwright
```

## Prerequisites

Node.js 24 (built on 24.22.1). npm.

## Install and run

```powershell
npm install
copy .env.example .env
npm run db:reset
npm run dev
```

Open http://localhost:3000. `db:reset` wipes profile and outreach. Use `npm run db:seed` to refresh the directory only.

## Environment

`.env.example`: `DATABASE_PATH=data/aagaz.db`, `OUTREACH_MODE=simulation`, empty SMTP fields. Never put a founder address in `ALLOWED_TEST_EMAIL`.

## Tests

```powershell
npm test
npm run lint
npm run build
npm run test:e2e
npm run data:report
npm run matching:examples
```

E2E uses `data/e2e.db`, not your personal database.

## Email methodology

Public pages only. Role inboxes are not personal. MX ≠ deliverable mailbox. See `docs/methodology.md` heading 3 and `research/founder_email_methodology.md`.

## Limitations

Thirty sourced companies is the floor, not market coverage. Most founder emails are unknown. Hiring notes are empty. Matching is rule-based, not an LLM.

## Docs

- `docs/methodology.md` — nine headings for Google Docs paste
- `docs/cost_analysis.md`
- `docs/walkthrough.md`
- `docs/e2e_validation.md`
- Assignment brief: `Proofr _ Tech Internship Assignment Brief.docx`

## Future

More verified companies and hiring URLs before models or multi-user.

## License

MIT.
