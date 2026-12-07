# Cost analysis

Assumptions are labelled. Access date for commercial pages: 6 December 2026. Re-check prices before purchasing.

## Actual monetary expenditure

| Item | Amount |
|------|--------|
| Paid LLM APIs in the product | $0 |
| Email find/verify APIs | $0 |
| Hosting | $0 (local) |
| SQLite | $0 |
| SMTP production send | $0 (simulation default) |
| Domain / app store | $0 |

Development used Cursor and Exa under existing accounts. Those are not itemised invoices in this repo.

## Runtime and hosting

One Node process, one SQLite file (`data/aagaz.db`, gitignored). No cloud database. Optional SMTP is off unless the operator sets `OUTREACH_MODE=smtp`.

## Data research time (assumption)

| Activity | Assumption |
|----------|------------|
| Official page read + evidence row | 15–25 minutes per company |
| 30 companies | ~8–12 hours |
| Email MX spot checks | minutes, not a full pass on all 61 people |

## Cost per 1,000 founder contacts

This sample: 4 public role addresses / 61 people. Extrapolating "found emails" at that rate is not a production SLA.

If one bought Hunter/ZeroBounce/NeverBounce-class credits, public 2026 marketing pages typically quote on the order of **$0.01–$0.10+ per credit** depending on plan (verify live). Apollo is a CRM bundle, not a per-address line item. Aagaz's method is human-readable pages plus optional DNS MX — cash **$0**, coverage **low**.

## Future scale

Multi-user would need Postgres or similar, object storage for CVs, auth, and a refresh budget for re-reading company pages. Embeddings and LLMs would add token cost; they are not in the current architecture.
