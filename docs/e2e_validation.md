# E2E validation

Date: 7 December 2026.

- Node: 24.22.1
- npm: 11.19.1
- Next.js: 16.5.0
- Browser: Playwright Chromium
- Command: `npm run test:e2e`
- App: `scripts/e2e-webserver.ts` resets `DATABASE_PATH=data/e2e.db`, runs `next build`, then `next start --port 4173`
- `OUTREACH_MODE=simulation`
- `ALLOWED_TEST_EMAIL=tester@example.com`
- Fixture: CSV seed plus fictional Ananya Rao sample

## Result

**Pass.** `tests/e2e/outreach.spec.ts` — 1 passed (last run ~2.9s test, ~20.9s wall after reuse of a warm `.next`).

## Steps executed (not inspected)

| Step | Result |
| --- | --- |
| Open `/` | Pass (dashboard screenshot) |
| `/profile` → load sample → save | Pass |
| `/discover` `discover-list` founder links | Pass |
| First founder, Evidence visible | Pass |
| Draft email, edit body, notes, follow-up, save, reload | Pass |
| Mark ready, approve | Pass |
| POST `/api/outreach/:id/send` with `requestedTo: founder@postman.com` | **403**, status stayed Approved |
| Simulate send | UI: “Simulation successful. No email was delivered.” Status Simulated test sent |
| PATCH `{ status: "test_sent" }` | **400** (only the send path may assign `test_sent`) |
| `/outreach` tracker shows draft and notes | Pass |
| `/data-quality` shows sample stats including 30 startups | Pass |

## Screenshots

Written by the spec to `docs/assets/`:

- `dashboard.png`
- `profile.png`
- `discover.png`
- `founder.png`
- `email-editor.png`
- `outreach.png`
- `data-quality.png`

## Limitations

- Chromium only.
- Isolated `data/e2e.db`; does not mutate `data/aagaz.db`.
- Simulation mode; no SMTP socket.
- `next build` inside the webServer makes the first e2e run slower.
