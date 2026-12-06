# Architecture

Aagaz is one Next.js application. The browser talks to React server components. Domain rules live in `src/lib` as TypeScript functions. SQLite is a file on the same machine. There is no separate API process, no account system, and no paid model.

```mermaid
flowchart LR
  subgraph ui [Next.js UI]
    Profile[Profile and CV]
    Discover[Discovery]
    Founder[Founder profile]
    Editor[Email editor]
    Tracker[Outreach tracker]
  end
  subgraph core [src/lib]
    CV[CV parser]
    Rank[Weighted scorer]
    Mail[Fact templates]
    Guard[Send guard]
  end
  DB[(node:sqlite file)]
  Profile --> CV --> DB
  DB --> Rank --> Discover
  Discover --> Founder --> Mail --> Editor
  Editor --> Guard --> Tracker
  Tracker --> DB
```

Phases 0–1 implement the shell, database, and directory loader. Phases 3–5 implement profile upload, weighted discovery, founder profiles, and grounded email drafts. Send guard and outreach sending are Phase 6.

## Stack

- Next.js 16.5.0 App Router, React 19.3.1, TypeScript
- Tailwind CSS 4 and shadcn/ui (`base-nova`, the current CLI default)
- `node:sqlite` `DatabaseSync` on Node.js 24.22.1
- `csv-parse` for CSV
- Vitest for unit tests

## Why this shape

Next.js is enough because the product is one local user and a handful of screens. Server components can read SQLite directly. A second Python API would add a process to install without helping the demo.

`node:sqlite` ships with Node 24, so the app does not compile a native addon. `better-sqlite3` needs that compile on Windows. PostgreSQL adds a server this sample does not need. Drizzle's documented `node:sqlite` setup currently installs `drizzle-orm@rc`. The stable package was not adopted. SQL lives in `src/lib/db/schema.sql`.

Templates and a weighted score are preferred to a local LLM. Ollama is not installed. A template can only insert stored facts, which is the property the assignment asks for. That code arrives in later phases.

PyMuPDF is AGPL, so it is not a dependency. PDF text will use `unpdf` when the profile phase is built.

## Layout

```text
src/app/                 routes
src/components/ui/       shadcn components
src/lib/db/              connection, schema, seed, report
src/lib/ingest/          csv, normalize, dedupe, validate
data/                    fixture CSV and the gitignored database
research/                source notes
docs/                    architecture, plan, progress
tests/unit/              Vitest
tests/fixtures/          valid and invalid CSV cases
scripts/                 db:seed, db:reset, data:report
```

`getDb()` is exported from `src/lib/db/index.ts`, which imports `server-only`. Scripts import `src/lib/db/connection.ts` instead, because the `server-only` package throws outside Next's server runtime. Client components must not import either module.

The connection is cached on `globalThis` so a dev reload does not open a second handle. Every connection runs `PRAGMA foreign_keys = ON`. `evidence.entity_id` is polymorphic, so it has no foreign key. Seed validation checks that each evidence row points at a startup or founder that exists in the same CSV load.

## Tables

- `startups` — company facts, domain unique, industry check, hiring note and hiring URL both set or both null
- `founders` — person facts, foreign key to `startups`
- `evidence` — source URL and fact for a field
- `profile` — the one local user
- `profile_facts` — CV and manual facts
- `outreach` — a draft and its status, foreign key to `founders`

Text ids. Unknowns are NULL. Tag lists and preference lists are JSON text. Dates are `YYYY-MM-DD`.

## Routes

Planned screens:

- `/` workspace home, implemented
- `/profile`
- `/discover`
- `/founders/[id]`
- `/outreach`
- `/outreach/[id]`
- `/data-quality`

Planned mutations, not implemented:

- `POST /api/profile/cv`
- `PUT /api/profile`
- `POST /api/outreach`
- `PATCH /api/outreach/[id]`
- `POST /api/outreach/[id]/send`

Database pages set `export const dynamic = "force-dynamic"`. The home page also awaits `connection()` from `next/server` before it reads SQLite, which is the current Next.js way to keep a synchronous driver off the prerender path.

## Data flow

**CV to profile.** A PDF or DOCX becomes text. A section parser writes education, experience, skills, and projects as `profile_facts` with source `cv`. The user can edit those rows. Empty parse results stay empty.

**Matching.** The scorer reads the profile and each startup. Weights are skill 0.30, industry 0.20, token overlap 0.15, goal 0.15, location 0.10, hiring 0.10. Missing input scores that factor 0. The UI shows only factors that fired, quoting the overlapping strings.

**Email.** `src/lib/email/render.ts` generates overlap or conservative drafts with `assertGrounded`.

**Outreach tracker.** `/outreach` lists joined `outreach`, `founders`, and `startups` rows with search and status filters. Status transitions are validated in `src/lib/outreach/status.ts`. `PATCH /api/outreach/[id]` rejects direct `test_sent` assignment.

**Send guard.** `src/lib/outreach/guard.ts` resolves simulation vs SMTP test delivery. Posted `requestedTo` must match `ALLOWED_TEST_EMAIL` when provided; founder addresses are always blocked. `ALLOWED_TEST_EMAIL` cannot match any stored founder `email` before SMTP send.

**Send flow.** `POST /api/outreach/[id]/send` allows only `approved` drafts. Simulation sets `test_sent` with no transport. SMTP uses nodemailer with injectable transport in tests and always sends to the allowlisted inbox only.

## What is running today

`npm run db:seed` validates the three CSV files, then upserts them in one transaction. A validation error is thrown before the transaction starts, so an existing database is left as it was. `npm run db:reset` deletes profile and outreach as well, then loads the CSV again. `npm run db:seed` keeps profile rows and keeps outreach only for founders that are still in the file.
