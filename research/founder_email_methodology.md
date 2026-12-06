# Founder email methodology

Access date: 6 December 2026. This is the method. It is not a count of the Indian sample. That sample does not exist yet.

Sample outcome, counted by `npm run data:report` on 7 December 2026 from the sourced CSV, not by hand:

- Startups: 15
- Founders: 34
- Websites: 15
- Evidence rows: 114
- Publicly confirmed emails: 0
- Domain-valid emails: 0
- Inferred emails: 0
- Unknown contacts: 34
- Email type `none`: 34
- Startups and founders with the required evidence: 100%

The zero is the result of reading the company pages. Those pages named people and roles. They did not print a personal founder address. Role inboxes that appeared on a page, such as a general `info@` or `support@`, were not stored on a person's row.

The sample is smaller than the 30-company floor. Razorpay, Groww, CRED, Khatabook, ToolJet, Orange Health, Porter, and BharatPe were opened and did not name a founder on the page that loaded. Several other about URLs returned 404 or blocked the fetch. Those companies were left out instead of filled from memory.

## Where an address can come from

1. A page on the company site that prints the person's address.
2. A company contact page. `hello@`, `info@`, `contact@`, `support@`, `careers@`, and `team@` are role inboxes, not a founder's personal mailbox.
3. A public biography or press note that prints an address. The URL is stored with the fact.
4. A pattern such as `first.last@domain` only when two or more public personal addresses on that same domain show the pattern. One role inbox is not a pattern. If no domain shows two personal addresses, the inferred count stays 0.

LinkedIn, bought lists, and mailbox probing are out.

## Checks

- Syntax: one local part, one `@`, a dot in the domain.
- Domain: the website host, lowercased, `www.` removed.
- DNS: `dns.promises.resolveMx`. This phase does not run that check. The seed stores the confidence written in the CSV.
- No SMTP conversation with the mail server. Probing mailboxes is easy to get wrong, easy to get blocked, and a poor thing to do to a stranger's inbox.

An MX record means the domain accepts mail for some addresses. It does not mean this mailbox exists. The detail string for a public address with MX, when that check is added, is `mx_present_not_a_deliverability_proof`. No MX becomes `invalid` with detail `no_mx`. An offline check stays `unverified`.

## Labels

- `publicly_confirmed` — the address is printed on the cited page. A role inbox still uses this label and `email_type = role`, with the sentence "Company inbox published on the contact page."
- `domain_valid` — syntax is valid and an MX record exists. Not a claim that the mailbox exists.
- `inferred` — a pattern was observed. Never shown as confirmed. Cannot also be `publicly_confirmed`. The loader rejects that combination.
- `unverified` — an address is present and DNS was not checked.
- `invalid` — syntax failed, or the domain has no MX.
- `unknown` — no address. The UI says Unknown.

The Phase 1 fixture uses `unknown` and `email_type = none` because those rows have no address. That is a test fixture, not research.

## Free baseline

Software cost: $0. DNS lookups are free. The work is reading the company site.

Assumption, not a measurement: about 20 minutes to open the site, confirm the person, check a contact page, and record the URL. For 1,000 founders that is about 330 hours. Most of those 1,000 will stay `unknown`, because founder inboxes are rarely published. The hour figure is the assumption times 1,000, rounded to 330. It is not a timesheet.

## Commercial benchmarks, not used

These are list prices, not a quote for this repo, and they do not include the research hours above.

- Hunter (`https://hunter.io/pricing`): 1 credit to find an address, 0.5 credit to verify. Free is 50 credits a month. Starter is $49 a month for 2,000 credits, about $24.50 per 1,000 finds and about $12.25 per 1,000 verifications.
- ZeroBounce (`https://www.zerobounce.net/pricing`): pay-as-you-go from $39 for 2,000 validation credits, $0.0195 each, about $19.50 per 1,000. Their FAQ prices Email Finder at 20 credits per successful query.
- NeverBounce (`https://www.neverbounce.com/pricing`): $8 for 1,000 credits.
- Apollo, on its 7 August 2026 comparison page: Basic $49 per user per month on annual billing, plus a free tier.

A cheap verification credit does not make a guessed founder address a real one.
