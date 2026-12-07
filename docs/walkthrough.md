# Technical walkthrough

Short answers tied to this repo. Ananya Rao is fictional.

## Product

**What is Aagaz?** A local Next.js tool: sourced Indian startups, a CV profile, ranked founders, grounded email drafts, outreach status, simulation send.

**Problem?** Students need named people and a reason to write, without buying a prospecting suite or emailing strangers from an agent.

**Why this problem?** The brief maps onto Mapped-like outreach with an India sample you can defend.

**User?** One person on a laptop. Not a sales team.

**Vs Mapped?** Mapped is hosted, graph-scale, LLM drafts, mailbox send. Aagaz is SQLite, templates, evidence URLs, and a hard allowlist. We did not copy Mapped's UI.

## Data

**Source?** Company about/leadership/contact/press pages. CSVs in `data/`.

**Founder identity?** Name and role must appear on that page, with evidence rows.

**Email coverage?** Most pages do not print a personal inbox. Unknown is honest.

**No fabrication?** Validators reject missing evidence, duplicate domains, inferred-as-confirmed. Seed fails closed.

## Engineering

**Why Next.js?** One TypeScript app, App Router, server SQLite via `connection()`.

**Why SQLite?** Single user, no ops, `node:sqlite` on Node 24.

**Data flow?** CSV → validate → upsert. CV → `unpdf`/`mammoth` → facts. Scorer → discover. Templates → outreach. Guard → simulate/SMTP.

**CV?** Digital PDF text layer, DOCX, or TXT. Heading parser. Heading-less file → one raw fact.

**Matching?** Weighted sum in `score.ts`. Weights in `weights.ts`. Deterministic given the same profile and rows.

**Formula?** `sum(partial_i * weight_i)` with partial in 0–1.

## Email intelligence

**Generated how?** Overlap or conservative string templates. Description excerpt is a verbatim prefix ≤240 characters.

**Hallucinations?** `assertGrounded` in `grounding.ts`. Denylist for “we met”, alumni, etc. No founder email in the body.

**Regenerate?** Increments `variant`, next overlap factor. One factor → same body, UI says unchanged.

**No overlap?** Conservative template. No invented commonality.

## Security

**CV?** SQLite `profile` / `profile_facts`, local file, gitignored DB.

**DB?** `getDb()` cached, `server-only` in `src/lib/db/index.ts`. Scripts use `connection.ts`.

**Secrets?** `.env` gitignored. `.env.example` has empty SMTP.

**Send guard?** `resolveRecipient`. Posted address must match `ALLOWED_TEST_EMAIL`. Never the founder column. Simulation opens no socket. SMTP envelope is only the allowlist. Allowlist cannot match a stored founder email.

## Judgment

**Not built?** Multi-user, LLM drafts, mailbox probing, open tracking, Playwright-authenticated Mapped scrape.

**Hard trade-off?** 30 sourced companies vs a larger dirty list. We kept the validators.

**More time?** Hiring URLs, more companies, fact-row editing, hosted demo.

**First as founding engineer?** More verified India data and hiring signals.
