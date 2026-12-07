# Data sourcing and evidence

Aagaz ships a **hand-curated CSV sample**, not a live crawl of the Indian startup market. Every kept company has an official-domain page that names a person and a role, plus required evidence URLs.

Collection date referenced in methodology: **7 December 2026**. Counts below are from `npm run data:report` on that documentation pass.

## Live measurements

| Metric | Value |
| --- | --- |
| Startups | 30 |
| Founders | 61 |
| Evidence rows | 237 |
| Official websites | 30 |
| Publicly confirmed emails | 4 |
| Personal emails | 0 |
| Inferred emails | 0 |
| Unknown / none contacts | 57 |
| Hiring notes | 0 |
| Required evidence coverage | 100% |

Required evidence: startup `website` and `description`; founder `name` and `role`. Optional fields (city, year, email) need their own evidence URL when filled.

## How rows are stored

| Artifact | Role |
| --- | --- |
| `data/startups.csv` | Company fields + `source_url` |
| `data/founders.csv` | People + email labels |
| `data/sources.csv` | Extra listing URLs |
| `src/lib/db/seed.ts` | Upsert into SQLite |
| `evidence` table | One row per field/URL/fact |

Founder identities are **named on company pages**, then stored as `founders` linked by `startup_id`. They are not inferred from job titles alone.

## Source types

Facts used for matching and founder pages come from **official websites** (about, leadership, team, contact, press on the same domain). News sites are not used as fact sources unless hosted on the company domain.

Adapters under `src/lib/ingest/scrape/` can fetch public HTML (robots-aware). A dry-run against YC-style directories discovered **0** companies because those pages are JavaScript-heavy. That code is **not** how the 30-company sample was filled.

## Email labels

| Label | Meaning in this repo |
| --- | --- |
| Publicly listed / `publicly_confirmed` | Printed on the company site |
| Role (`email_type = role`) | Inbox such as `press@`, `support@`, `india@` |
| Personal | Named person’s mailbox on the site (this sample: **0**) |
| Inferred | Pattern `first.last@domain` only if two public personal addresses show the pattern (this sample: **0**) |
| Unverified | Stored but not treated as confirmed |
| Unknown / none | No public address |

**MX lookup is not mailbox proof.** Detail string in code: `mx_present_not_a_deliverability_proof`. We never claim every email is verified.

Current confirmed role inboxes (dataset, not for sending): Upstox support, Unacademy press, Kissflow `india@`, Dukaan `press@`.

## Coverage table (same report)

| Dimension | Coverage |
| --- | --- |
| Company website | 30 / 30 |
| Named founders | 61 people / 30 companies |
| Evidence rows | 237 |
| Personal email | 0 / 61 |
| Role email | 4 / 61 |
| Hiring note + URL | 0 / 30 |

## What is missing

- Hiring pages were not captured with URLs, so the hiring weight is always 0 in live ranking.
- Most people have no public email (~93% unknown).
- Razorpay-style about pages without named founders were **rejected**, not invented.
- LinkedIn and other authenticated/restricted services are **not** scraped.

## Responsible sourcing

- Public, permitted pages only; preserve `evidence.url`.
- Do not bypass login, paywalls, or robots.
- Do not invent personal details or emails.
- Do not send outreach to real founders (default simulation; allowlist cannot be a founder contact).

Human research time is the real cost; commercial finders were not purchased. See [cost_analysis.md](cost_analysis.md).
