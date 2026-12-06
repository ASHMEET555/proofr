# Data quality

Collection date: 7 December 2026.

Numbers below are copied from `data/quality_report.json`, produced by `npm run data:report` after `npm run db:reset`.

- Startups: 24
- Founders: 51
- Official websites verified: 24
- Evidence rows: 177
- Publicly confirmed emails: 2
- Role-based emails: 2
- Personal emails: 0
- Inferred addresses: 0
- Unknown addresses: 49
- Invalid addresses: 0
- Unverified addresses: 0
- Companies with a hiring note: 0
- Required evidence coverage: 100% of startups and 100% of founders

The two public addresses are role inboxes printed on the company page: `support@upstox.com` and `press@unacademy.com`. Both domains returned MX records. That detail is `mx_present_not_a_deliverability_proof`. It does not mean the mailbox exists.

No personal founder address was printed on the pages that were kept. No address was inferred.

The sample is under the 30-company floor. A company was added only when its own site named a person and a role and supported an India office, headquarters, or an explicit India base. Razorpay's about page gives a Bengaluru headquarters and says the company was founded by IIT Roorkee alumni, without naming them. Groww, CRED, Khatabook, ToolJet, Orange Health, Porter, BharatPe, Paytm, Policybazaar, and several others loaded and did not name a founder. BrowserStack names Ritesh Arora and Nakul Aggarwal, and the India lines on that page are an award and an IIT Bombay gift, not an office. Meesho, Shiprocket, Ather, Zenoti's leadership title, Hevo, Darwinbox, and MoEngage did not return a usable page. Those companies were left out.

The test fixture under `tests/fixtures/` is still the fictional Nila Labs sample. `npm test` uses that fixture. `npm run db:reset` loads `data/`.
