# Aagaz methodology

Paste this document into Google Docs with these nine headings unchanged. Figures come from `npm run data:report` after the 30-startup seed. Ananya Rao is a **fictional** demo profile.

## 1. Approach

Indian students and early-career engineers need a way to find **named founders** at Indian technology companies and write a short, factual note. Mapped does this commercially with a large graph and LLM drafts. Aagaz is a local, single-user desk: a sourced CSV directory, a CV-derived profile, a weighted scorer, template emails, and a send path that cannot reach a founder inbox.

The assignment asked for data collection, matching, drafts, and a write-up. We implemented a working product instead of a slide deck: Next.js, SQLite, and deterministic code. We did not build bulk mail, open tracking, or a multi-tenant SaaS.

Product journey: landing → dashboard → profile (CV) → discover → founder evidence → draft → ready → approve → simulate send → tracker → data quality.

**Find the right person. Understand the overlap. Write with context.**

Trade-off: a small evidence-backed sample over an unverified large list.

```mermaid
flowchart LR
  subgraph user [Operator]
    L[Landing]
    P[Profile]
    D[Discover]
    F[Founder]
    E[Email]
    T[Tracker]
  end
  subgraph engine [Deterministic core]
    CV[CV extract]
    SC[Weighted score]
    GR[Grounded template]
    GD[Send guard]
  end
  L --> P --> CV
  CV --> D --> SC
  SC --> F --> E --> GR
  GR --> T --> GD
```

## 2. Data sourcing

Companies were found from public knowledge of Indian technology firms, then kept only when an official page (about, leadership, team, contact, or press on the same domain) named a person and a role and supported an India headquarters or founding office. Pages were read on 7 December 2026.

Required evidence: startup `website` and `description`; founder `name` and `role`. Optional fields that are filled (city, year, email) carry their own evidence URL. Duplicate domains and duplicate founder names per company fail validation. `npm run db:seed` upserts the directory and keeps profile and outreach.

Actual counts from `npm run data:report` after the 30-company load: startups **30**, founders **61**, websites 30, evidence **237**. Publicly confirmed emails **4** (role inboxes). Unknown/none contacts **57**. Hiring notes **0**. Required evidence coverage **100%**.

Added in the final sprint from official pages: Cashfree Payments, Kissflow, Dukaan, InMobi, Freshworks, Delhivery.

Rejected or unused: Razorpay (no named founders on about), Groww, CRED, many 403/timeouts, BrowserStack (founders named, India office not stated as an office). News sites were not used as fact sources except when hosted on the company domain.

YC/Antler HTML adapters exist but a public-HTML dry-run discovered **0** companies (JavaScript directories). The shipped dataset is the CSV, not a live scraper.

```mermaid
flowchart TB
  Pub[Official company pages]
  CSV[data/startups.csv founders.csv sources.csv]
  Val[Validate unique domain required evidence]
  DB[(SQLite startups founders evidence)]
  Pub --> CSV --> Val --> DB
  HTML[Scrape adapters] -.->|not used as live fill| CSV
```

Detail: [data-sourcing.md](data-sourcing.md).

## 3. Email-finding method

Addresses are stored only if printed on the company site. Role inboxes (`press@`, `support@`, `india@`) are labelled `role`, not personal. Inference (`first.last@domain`) is allowed only when two public personal addresses on that domain show a pattern; this sample has **0 inferred**. LinkedIn scraping and SMTP mailbox probing are out.

Confidence: `publicly_confirmed`, `domain_valid`, `inferred`, `unverified`, `invalid`, `unknown`. MX (`dns.promises.resolveMx`) means the domain has mail exchangers. It does **not** prove the mailbox exists. Detail string: `mx_present_not_a_deliverability_proof`.

Sample: 4 publicly confirmed role addresses (Upstox support, Unacademy press, Kissflow india@, Dukaan press@). 0 personal. ~93% of people have no public address.

Cost per 1,000 founders (research access December 2026; verify before buying): Hunter, ZeroBounce, NeverBounce, and Apollo charge on the order of tens to low hundreds of USD per thousand credits on published marketing pages. This project spent **$0** on those APIs. Human research time for ~30 companies is the real cost (see [cost_analysis.md](cost_analysis.md)).

## 4. Matching and personalisation

Weights in `src/lib/matching/weights.ts`: skill **0.30**, industry **0.20**, token **0.15**, goal **0.15**, location **0.10**, hiring **0.10**. Each factor is 0–1. Total is the weighted sum. Missing inputs score 0. Sort is score descending, then name. A score is **overlap**, not a reply probability.

\[
\text{score} = \sum_i w_i \cdot c_i
\]

```mermaid
flowchart TB
  Prof[Profile skills industries goals locations CV facts]
  Co[Startup description industry tags HQ hiring_note]
  Prof --> J1[Skill Jaccard 0.30]
  Prof --> J2[Industry exact 0.20]
  Prof --> J3[Token Jaccard 0.15]
  Prof --> J4[Goals Jaccard 0.15]
  Prof --> J5[Location substring 0.10]
  Co --> J1
  Co --> J2
  Co --> J3
  Co --> J4
  Co --> J5
  Co --> J6[Hiring binary 0.10]
  J1 --> Sum[toFixed 4]
  J2 --> Sum
  J3 --> Sum
  J4 --> Sum
  J5 --> Sum
  J6 --> Sum
  Sum --> Rank[Sort score then name]
  Rank --> Chips[Quote overlapping strings]
```

Worked examples from `npm run matching:examples` (fictional Ananya Rao vs live directory):

Postman **0.3694** — skill 0.1045×0.3=0.0313; industry 1×0.2=0.2000; token 0.1045×0.15=0.0157; goal 0.1489×0.15=0.0223; location 1×0.1=0.1000; hiring 0.

Hasura **0.3548** — skill 0.0833×0.3=0.0250; industry 1×0.2=0.2000; token 0.0833×0.15=0.0125; goal 0.1154×0.15=0.0173; location 1×0.1=0.1000; hiring 0.

Overlap emails fire when skill, token, or hiring > 0. Conservative emails do not invent a connection. `assertGrounded` strips used facts and glue; leftover letters fail generation. Regeneration rotates overlap factors via `variant`. Fact IDs stay on the outreach row when the user edits text.

Full write-up: [matching-methodology.md](matching-methodology.md).

## 5. Tools and AI used

Cursor (Grok) wrote and edited code. Exa was used to read official pages. Stack: Next.js 16.5, React 19, TypeScript, Tailwind 4, shadcn/ui, `node:sqlite`, `csv-parse`, `unpdf`, `mammoth`, Vitest, Playwright, `pdf-lib` (demo CV PDF), Nodemailer (optional SMTP to an allowlisted inbox only). Git/GitHub for source.

Matching and emails are **not** LLM calls. No local Ollama, no paid generative API in the product.

## 6. Tech stack and architecture

Monolithic Next.js App Router. Server Components read SQLite. Mutations are Route Handlers. Domain modules live in `src/lib/{ingest,profile,matching,email,outreach,founders}`.

```mermaid
flowchart TB
  subgraph browser [Browser]
    UI[Pages and client editors]
  end
  subgraph next [Next.js 16 App Router]
    RSC[Server Components]
    API[Route Handlers nodejs]
  end
  subgraph lib [Domain]
    Ingest[CSV seed]
    Prof[Profile extract]
    Match[scoreStartupDetailed]
    Mail[renderEmail assertGrounded]
    Send[sendOutreachDraft]
  end
  DB[(node:sqlite)]
  CSV[Committed CSVs]
  UI --> RSC
  UI --> API
  CSV --> Ingest --> DB
  API --> Prof --> DB
  RSC --> Match --> DB
  API --> Mail --> DB
  API --> Send --> DB
```

Outreach path (founder inboxes blocked):

```mermaid
flowchart LR
  A[Select founder] --> B[Generate draft]
  B --> C[Grounding]
  C --> D[Edit]
  D --> E[ready then approved]
  E --> F[POST send]
  F --> G{resolveRecipient}
  G -->|simulation| H[test_sent no SMTP]
  G -->|not allowlist| I[403]
  G -->|smtp allowlist| J[Nodemailer test inbox]
```

Rejected: Python sidecar, PostgreSQL, Prisma, embeddings, paid LLMs, better-sqlite3 (native compile). `node:sqlite` on Node 24 keeps one runtime.

ER diagram and module notes: [architecture.md](architecture.md), [system-design.md](system-design.md).

## 7. Costs

Actual cash: $0 for APIs, DB, email, and hosting (local). Cursor/Exa usage is the author's existing tools, not billed to this repo. Labour is the main cost. Commercial email find/verify: see heading 3. Future multi-user hosting would add SQLite replacement, auth, and backups — not built.

Hosted demo on Vercel is free-tier: **ephemeral** `/tmp` SQLite, not a paid database.

## 8. Limitations and trade-offs

Thirty companies is the assignment floor, not a market map. Hiring notes are still 0. Most founder emails are unknown. PDF extraction needs a text layer. Token overlap is crude. No LLM rewriting. No reply detection, follow-up automation, or open tracking. Single-user, local-first. Mapped's logged-in product was not fully inspected. Profile facts are not individually edited in the main UI (preferences and CV re-parse are). Playwright e2e uses a temp database. Vercel Fluid functions do not share SQLite; the demo hydrates from the browser.

## 9. Beyond the product (brownie points)

1. Grow the evidence-backed India sample. 2. Capture hiring pages with URLs. 3. Improve career-fit ranking. 4. Stronger CV parsing. 5. Embeddings only when the set is large enough. 6. Human-approved LLM assist, never silent. 7. Outreach analytics. 8. Multi-user later, with privacy. 9. No mailbox probing.

As founding engineer, expand verified data and hiring signals before adding models.
