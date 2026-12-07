# Architecture

Aagaz is a **single Next.js 16 App Router process**. The browser renders React Server Components and a few client editors. Mutations go through Route Handlers (`src/app/api`). Domain rules live in `src/lib`. Persistence is **`node:sqlite` `DatabaseSync`** on disk. There is no separate API service, no multi-user auth, and no LLM in the ranking or email path.

## Why App Router

The product is one operator, a handful of screens, and a file database. Server Components can call `getDb()` after `connection()` without a REST hop. Route Handlers exist only where the UI posts files, JSON, or send actions. A Python sidecar or Prisma/Postgres would add install cost without changing the assignment demo.

## What runs where

| Layer | Runs | Examples |
| --- | --- | --- |
| Pages | Server (RSC) unless marked `"use client"` | dashboard, discover, founder, data-quality |
| Editors / hydrate | Client | profile form, outreach editor, tracker merge |
| Route Handlers | Node `runtime = "nodejs"` | `/api/profile/*`, `/api/outreach/*` |
| Domain | Server-only modules | matching, ingest, email, guard |
| SQLite | Same Node process | `src/lib/db/connection.ts` |

Data reaches RSC via repositories (`getUserProfile`, `rankStartups`, `getFounderBundle`, `listOutreach`). Client pages POST JSON or `FormData`, then re-read.

Validation: CSV ingest (`src/lib/ingest/validate.ts`), industry allowlist on profile PUT, outreach status machine, send guard, `assertGrounded` on generated bodies.

Database access is encapsulated: pages and APIs do not open `DatabaseSync` themselves; they call `getDb()` through repositories. Foreign keys: `PRAGMA foreign_keys = ON` in `openDatabase`. Seed upserts startups/founders/evidence and **does not wipe** `profile`, `profile_facts`, or `outreach` (`npm run db:seed`). `npm run db:reset` deletes the file and reseeds.

On Vercel, `VERCEL=1` forces `/tmp/aagaz.db` and auto-seeds from traced CSVs. Fluid lambdas do not share that file; the UI hydrates a compact snapshot from cookies/`localStorage`. See [deployment.md](deployment.md).

---

## High-level system

```mermaid
flowchart TB
  subgraph browser [Browser]
    Pages[App Router pages]
    Client[Client editors and hydrate]
  end
  subgraph next [Next.js]
    RSC[Server Components]
    API[Route Handlers]
  end
  subgraph domain [src/lib]
    Ingest[ingest CSV validate seed]
    Profile[profile extract structure]
    Match[matching score and rank]
    Email[email templates grounding]
    Outreach[outreach status send]
    Founders[founders repository]
  end
  subgraph store [Persistence]
    SQLite[(SQLite aagaz.db)]
    CSV[data startups founders sources.csv]
  end
  Pages --> RSC
  Client --> API
  RSC --> Match
  RSC --> Founders
  RSC --> Profile
  API --> Profile
  API --> Email
  API --> Outreach
  CSV --> Ingest --> SQLite
  Profile --> SQLite
  Match --> SQLite
  Founders --> SQLite
  Email --> SQLite
  Outreach --> SQLite
```

---

## Data ingestion and lifecycle

Shipped companies come from **committed CSVs**, not a live scraper filling the directory.

```mermaid
flowchart LR
  subgraph implemented [Implemented]
    CSV[data/startups.csv founders.csv sources.csv]
    Val[validate and dedupe]
    Seed[db:seed upsert]
    SU[startups]
    FO[founders]
    EV[evidence]
    PF[profile plus facts]
    Rank[rankStartups]
    Rec[Discover recommendations]
  end
  subgraph notLive [Not a live fill]
    YC[YC and Antler HTML adapters]
  end
  CSV --> Val --> Seed
  Seed --> SU
  Seed --> FO
  Seed --> EV
  PF --> Rank
  SU --> Rank
  Rank --> Rec
  YC -.->|dry-run discovered 0 companies| CSV
```

Adapters in `src/lib/ingest/scrape/` respect robots, fetch HTML, and persist only if a dry-run finds named companies. A public-HTML run did **not** add rows. Treat that path as research code, not the production dataset.

---

## Matching architecture

```mermaid
flowchart TB
  P[getUserProfile]
  S[startup rows from SQLite]
  P --> SK[skill Jaccard vs description tags industry]
  P --> IN[industry exact match]
  P --> TK[token Jaccard CV plus facts]
  P --> GO[goals plus experience facts]
  P --> LO[location substring on HQ or description]
  S --> HI[hiring 1 if hiring_note else 0]
  SK --> W[weighted sum MATCH_WEIGHTS]
  IN --> W
  TK --> W
  GO --> W
  LO --> W
  HI --> W
  W --> R[toFixed 4 then sort score desc name]
  R --> C[chips from overlapping strings]
```

Entry points: `scoreStartupDetailed` / `scoreStartup` in `src/lib/matching/score.ts`, `rankStartups` in `src/lib/matching/rank.ts`. Weights: `src/lib/matching/weights.ts`.

---

## Outreach security

Founder inboxes in SQLite are **never** the SMTP destination.

```mermaid
flowchart LR
  Sel[Founder selected] --> Gen[renderEmail overlap or conservative]
  Gen --> Gr[assertGrounded strip emails deny phrases]
  Gr --> Ed[User edits subject body]
  Ed --> Ready[status ready]
  Ready --> Ap[status approved]
  Ap --> Send[POST /api/outreach/id/send]
  Send --> Res[resolveRecipient]
  Res -->|OUTREACH_MODE simulation| Sim[mark test_sent no SMTP]
  Res -->|requestedTo not allowlist| Block[403]
  Res -->|smtp plus allowlist not in founders| Smtp[Nodemailer to ALLOWED_TEST_EMAIL]
```

PATCH cannot set `test_sent`. Send requires `approved`. Empty `requestedTo` in simulation still succeeds and does not deliver mail.

---

## Database ER diagram

Source: `src/lib/db/schema.sql`. Only tables that exist are shown.

```mermaid
erDiagram
  startups ||--o{ founders : employs
  startups ||--o{ evidence : "entity startup"
  founders ||--o{ evidence : "entity founder"
  founders ||--o{ outreach : drafts
  startups ||--o{ company_sources : listed
  founders ||--o| founder_verification : verifies
  ingestion_sources ||--o{ ingestion_runs : runs
  profile ||--o{ profile_facts : "logical one profile"

  startups {
    text id PK
    text name
    text website
    text domain UK
    text industry
    text description
    text hq_city
    text hq_region
    int founded_year
    text hiring_note
    text hiring_source_url
    text tags_json
    text source_url
    text last_verified
  }

  founders {
    text id PK
    text startup_id FK
    text name
    text role
    text email
    text email_type
    text confidence
    text verification_status
    text contact_source_url
  }

  evidence {
    text id PK
    text entity_type
    text entity_id
    text field
    text url
    text fact
    text collected_on
    text confidence
  }

  profile {
    text id PK
    text full_name
    text headline
    text cv_text
    text skills_json
    text goals_json
    text industries_json
    text locations_json
  }

  profile_facts {
    text id PK
    text kind
    text text
    text source
    int sort_order
  }

  outreach {
    text id PK
    text founder_id FK
    text subject
    text body
    text fact_ids_json
    text template_id
    int variant
    text status
    text notes
    text follow_up_on
  }

  ingestion_sources {
    text id PK
    text name
    text kind
    text base_url
    text policy_status
  }

  ingestion_runs {
    text id PK
    text source_id
    text status
    int dry_run
    text stats_json
  }

  founder_verification {
    text founder_id PK
    text status
    int source_count
  }

  company_sources {
    text startup_id PK
    text source_id PK
    text source_url PK
    text country
    text batch
  }
```

### Entity purposes

| Table | Purpose |
| --- | --- |
| `startups` | Company row; industry CHECK list; hiring note only with source URL |
| `founders` | Named person; email optional; type/confidence labels |
| `evidence` | Field-level URL + fact for startup or founder |
| `profile` | Single-user CV-derived preferences (one logical row in practice) |
| `profile_facts` | Extracted lines (education, skill, …) |
| `outreach` | Drafts keyed by founder |
| `ingestion_*` | Source policy and dry-run stats |
| `founder_verification` | Corroboration status |
| `company_sources` | Extra listing URLs (YC, etc.) |

`evidence.entity_id` is not a SQL FK (polymorphic `entity_type`). `profile_facts` has no FK to `profile` (single-user desk). Seed preserves user tables; reset does not.

---

## Stack choices

- Next.js 16.5, React 19, TypeScript, Tailwind 4, shadcn/ui
- `node:sqlite` (Node ≥ 22; developed on 24.22.1)
- `csv-parse`, `unpdf`, `mammoth`, optional Nodemailer
- Vitest, Playwright

Rejected: Python sidecar, Prisma, embeddings as the ranker, paid LLMs in the product path, `better-sqlite3` native compile.
