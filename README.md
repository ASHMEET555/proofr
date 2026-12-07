# Aagaz

**Evidence-based Indian startup founder discovery.**

Aagaz helps students and early-career engineers discover **named founders** at Indian technology companies, see **why** a match exists, and draft a short note that stays inside saved profile facts and sourced company text.

**Find the right person. Understand the overlap. Write with context.**

It is a local-first, single-user Next.js application: CSV-backed directory, `node:sqlite`, deterministic weighted ranking, template emails with `assertGrounded`, and a send path that **cannot mail a founder inbox** in the default simulation mode.

[Documentation index](docs/README.md) · [Architecture](docs/architecture.md) · [Methodology](docs/methodology.md) · [Live demo](https://aagaz-three.vercel.app)

[![Next.js](https://img.shields.io/badge/Next.js-16.5-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Ananya Rao is a **fictional** demo profile. Matching is **not** an LLM ranking. A high score is overlap, not a reply probability.

---

## Live demo

Production (Vercel, observed in this project): **https://aagaz-three.vercel.app**

Hosted SQLite lives under `/tmp` and is **ephemeral**. Profile and drafts may reset between serverless instances. The app restores a compact profile and drafts from the **browser** when possible. Local `npm run dev` uses a persistent `data/aagaz.db`.

Details: [docs/deployment.md](docs/deployment.md).

---

## Product demo

Walkthrough of landing, profile, discover, founder evidence, grounded email draft, and simulation-only outreach. Click the GIF to open the full recording (GitHub plays the `.mp4` on the file page).

[![Aagaz product demo](docs/assets/aagaz-demo.gif)](docs/assets/aagaz-demo.mp4)

**[Watch the video demo](docs/assets/aagaz-demo.mp4)** · [Live app](https://aagaz-three.vercel.app)

Still frames for architecture write-ups remain in [`docs/assets/`](docs/assets/) and are listed in [docs/README.md](docs/README.md#screenshots). They are not repeated here.

---

## Problem

A student or early-career engineer often:

- Does not know **which named people** at Indian startups match their skills.
- Relies on generic cold email.
- Cannot see **why** a tool recommended someone.
- Has no audit trail for company facts.

Aagaz addresses that with a **small, sourced sample**, explainable scores, and drafts that fail closed if they invent claims.

---

## Workflow

| Step | Route | User | Internally |
| --- | --- | --- | --- |
| 1 | `/` | Reads the product intro | Optional live counts from SQLite |
| 2 | `/dashboard` | Sees sample size and top matches | `dashboardCounts()`, `rankStartups()` |
| 3–4 | `/profile` | Uploads CV / sample / paste, saves | `unpdf` / `mammoth` / text → facts → `profile` + `profile_facts` |
| 5–6 | `/discover` | Filters, opens a founder | Weighted score 0–1, chips from overlapping strings |
| 7 | `/founders/[id]` | Reads evidence links | `evidence` rows for startup + founder |
| 8–9 | `/outreach/[id]` | Edits draft, ready, approve | `overlap` or `conservative` template + `assertGrounded` |
| 10 | `/outreach` | Notes, follow-up, simulate send | Status machine; `test_sent` only via send route |
| 11 | `/data-quality` | Inspects coverage | Live SQL aggregates + company table |

```mermaid
flowchart LR
  L["/"] --> D["/dashboard"]
  D --> P["/profile"]
  P --> F["/discover"]
  F --> G["/founders/id"]
  G --> E["/outreach/id"]
  E --> T["/outreach"]
  T --> Q["/data-quality"]
```

---

## Features

| Feature | What it does | Engineering |
| --- | --- | --- |
| Profile | Name, headline, skills, goals, industries, locations, facts | SQLite `profile` / `profile_facts`; PUT `/api/profile` |
| CV upload | PDF / DOCX / TXT, max 5 MB | `unpdf`, `mammoth`; scanned PDF is rejected unless OCR-preprocessed |
| Sample | Fictional Ananya Rao | `POST /api/profile/sample` |
| Discovery | Ranked founders + search/filters | `scoreStartupDetailed` + `rankStartups` |
| Matching | Weighted sum, chips | Weights in `src/lib/matching/weights.ts` |
| Founder page | Role, company, evidence URLs | `getFounderBundle` |
| Email | Overlap vs conservative templates | `renderEmail` + `assertGrounded` |
| Outreach | Statuses, notes, follow-up | PATCH cannot set `test_sent` |
| Send | Simulation default | Allowlist; founder addresses blocked |
| Data quality | Counts, labels, company table | `dataQualityPageModel()` |
| Hosted demo | Works without a shared disk | `/tmp` SQLite + browser snapshot hydrate |

**Not implemented as a live directory fill:** YC/Antler HTML adapters exist (`src/lib/ingest/scrape/`) but a public-HTML dry-run did **not** add companies. The shipped sample is the CSV in `data/`.

---

## Architecture

One Next.js 16 App Router process. Server Components read SQLite after `connection()`. Mutations are Route Handlers. Domain code lives in `src/lib/{ingest,profile,matching,email,outreach,founders}`.

```mermaid
flowchart TB
  subgraph browser [Browser]
    UI[React pages and editors]
  end
  subgraph next [Next.js App Router]
    RSC[Server Components]
    API[Route Handlers]
  end
  subgraph domain [src/lib]
    Ingest[CSV validate and seed]
    Prof[CV parse and profile]
    Match[Weighted scorer]
    Mail[Templates and grounding]
    Guard[Send guard]
  end
  DB[(node:sqlite)]
  CSV[data/*.csv]
  UI --> RSC
  UI --> API
  RSC --> Match
  RSC --> Prof
  API --> Mail
  API --> Guard
  CSV --> Ingest --> DB
  Prof --> DB
  Match --> DB
  Mail --> DB
  Guard --> DB
```

Full diagrams and ER model: [docs/architecture.md](docs/architecture.md).

---

## Matching (overview)

\[
\text{score} = \sum_i w_i \cdot c_i,\quad c_i \in [0,1],\quad \sum w_i = 1
\]

| Factor | Weight | Source |
| --- | --- | --- |
| Skill Jaccard | 0.30 | `MATCH_WEIGHTS.skill` |
| Industry exact | 0.20 | profile industries vs startup industry |
| Token Jaccard | 0.15 | CV/facts vs description/tags |
| Goals | 0.15 | goals + experience facts |
| Location | 0.10 | substring hit on HQ/description |
| Hiring | 0.10 | 1 if `hiring_note` present, else 0 |

Missing inputs contribute **0**. Sort: score descending, then name. Worked examples: [docs/matching-methodology.md](docs/matching-methodology.md). Script: `npm run matching:examples`.

---

## Dataset (live `npm run data:report`)

| Metric | Value |
| --- | --- |
| Startups | 30 |
| Founders | 61 |
| Evidence rows | 237 |
| Official websites | 30 |
| Publicly confirmed emails | 4 (role inboxes) |
| Personal / inferred | 0 / 0 |
| Unknown / none | 57 |
| Hiring notes | 0 |
| Required evidence coverage | 100% |

MX ≠ mailbox. Labels never say “verified deliverable”. [docs/data-sourcing.md](docs/data-sourcing.md).

---

## Security and outreach

- Default `OUTREACH_MODE=simulation` — no SMTP.
- `test_sent` only from `POST /api/outreach/[id]/send`.
- `requestedTo` must match `ALLOWED_TEST_EMAIL` or send is **403**.
- Generated body must not contain email addresses; denylisted relationship phrases are rejected.
- Founder inboxes in the dataset are not the test recipient.

---

## Stack

Next.js 16.5 · React 19 · TypeScript · Tailwind 4 · shadcn/ui · `node:sqlite` · `csv-parse` · `unpdf` · `mammoth` · Vitest · Playwright · optional Nodemailer.

---

## Setup

**Node.js 22+** (developed on 24.22.1). `node:sqlite` is required.

```powershell
npm install
copy .env.example .env
npm run db:reset
npm run dev
```

Open http://localhost:3000. `db:reset` wipes profile and outreach. `npm run db:seed` refreshes the directory only.

| Variable | Role |
| --- | --- |
| `DATABASE_PATH` | Local file; ignored on Vercel (uses `/tmp/aagaz.db`) |
| `OUTREACH_MODE` | `simulation` or `smtp` |
| `ALLOWED_TEST_EMAIL` | Optional; never a founder address |
| `SMTP_*` | Empty unless smtp mode |

---

## Commands

```powershell
npm test
npm run lint
npm run build
npm run test:e2e
npm run data:report
npm run matching:examples
```

E2E uses `data/e2e.db`, not `data/aagaz.db`.

---

## Testing (this documentation pass)

| Check | Result |
| --- | --- |
| `npm test` | **58 passed**, 9 files |
| `npm run lint` | **2 errors** (`setState` in effect in outreach hydrate/tracker) |
| `npm run build` | **Pass** |
| `npm run data:report` | 30 / 61 / 237 |
| `npm run matching:examples` | Postman 0.3694, Hasura 0.3548 |
| `npm run test:e2e` | Run locally with Chromium (`npx playwright install chromium`) |

---

## Limitations

- Thirty companies is the assignment **floor**, not a market map.
- Most founder emails unknown; hiring notes empty.
- Hosted demo: ephemeral SQLite; browser snapshots for profile/drafts.
- Rule-based matching and templates, not generative ranking.
- Ingest adapters for YC/Antler did not populate the CSV (JS-heavy directories).

---

## Docs

Start at [docs/README.md](docs/README.md).

| Document | Contents |
| --- | --- |
| [architecture.md](docs/architecture.md) | System, ER, security diagrams |
| [system-design.md](docs/system-design.md) | Modules, files, tests |
| [data-sourcing.md](docs/data-sourcing.md) | Sources, counts, email labels |
| [matching-methodology.md](docs/matching-methodology.md) | Formula and examples |
| [profile-extraction.md](docs/profile-extraction.md) | CV pipeline |
| [api-reference.md](docs/api-reference.md) | HTTP + pages |
| [project-structure.md](docs/project-structure.md) | Tree by responsibility |
| [deployment.md](docs/deployment.md) | Vercel and `/tmp` |
| [testing.md](docs/testing.md) | How tests are isolated |
| [methodology.md](docs/methodology.md) | Nine-heading submission write-up |
| [walkthrough.md](docs/walkthrough.md) | Oral Q&A |
| [cost_analysis.md](docs/cost_analysis.md) | Cash vs labour vs commercial |

Assignment brief: `Proofr _ Tech Internship Assignment Brief.docx`.

## License

MIT. See [LICENSE](LICENSE).
