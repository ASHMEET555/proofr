# Data quality

Collected 7 December 2026. Counts come from `npm run data:report` after `npm run db:reset`.

- 15 startups
- 34 founders
- 15 websites
- 114 evidence rows
- 0 publicly confirmed, domain-valid, or inferred emails
- 34 founders with confidence `unknown` and email type `none`
- 100% of startups have website and description evidence
- 100% of founders have name and role evidence

Every company row was kept only after an official about, leadership, or team page was read. The source URL is on the row. Founder names and roles are the titles on that page. Setu's three people are listed as CRO, CPO, and CTO. The team page does not call them founders, so the role column does not say founder.

No personal founder email was printed on the pages that were kept. A company inbox was not copied onto a person's row.

Pages that loaded but did not name a founder were skipped. That includes Razorpay, Groww, CRED, Khatabook, ToolJet, Orange Health, Porter, and BharatPe. BrowserStack names Ritesh Arora and Nakul Aggarwal on its company page, and the India mentions on that page are an award and a report, not an office, so it was left out. Observe.ai names founders and does not state an India office, so it was left out. Several URLs 404'd, including Hevo, Zenoti, Niramai's team page, and Darwinbox.

The test fixture under `tests/fixtures/` is still the fictional Nila Labs sample. It is not loaded by `npm run db:reset`.
