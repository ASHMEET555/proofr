# API and route reference

All Route Handlers set `export const runtime = "nodejs"`. There is no auth. Treat the app as a **single-user desk**. Do not put secrets in request bodies; env vars are documented in [deployment.md](deployment.md) without values.

JSON errors typically `{ "error": string }` with 400 / 403 / 404 / 502 / 500 as below.

---

## Frontend routes

| Path | Page file | Role |
| --- | --- | --- |
| `/` | `src/app/(marketing)/page.tsx` | Product landing |
| `/dashboard` | `src/app/(workspace)/dashboard/page.tsx` | Counts + top matches |
| `/profile` | `src/app/(workspace)/profile/page.tsx` | CV and preferences |
| `/discover` | `src/app/(workspace)/discover/page.tsx` | Ranked founders |
| `/founders/[id]` | `src/app/(workspace)/founders/[id]/page.tsx` | Founder + evidence |
| `/outreach` | `src/app/(workspace)/outreach/page.tsx` | Tracker |
| `/outreach/[id]` | `src/app/(workspace)/outreach/[id]/page.tsx` | Draft editor |
| `/data-quality` | `src/app/(workspace)/data-quality/page.tsx` | Coverage |

Workspace chrome: `src/app/(workspace)/layout.tsx`.

---

## `GET /api/profile`

Returns `{ profile }`. Also sets a compact profile cookie for hosted hydrate (`jsonWithProfile`).

## `PUT /api/profile`

**Body:** `{ fullName?, headline?, goals?, skills?, industries?, locations? }`. Industries must be in `INDUSTRIES` (`src/lib/ingest/constants.ts`).

**Success:** `{ profile }`. **400:** validation error. Updates `profile` row; does not replace CV facts unless those fields are part of the update helper.

## `POST /api/profile/cv`

`multipart/form-data` field `file`. Extracts text, `applyCvToProfile`. **400** on extract errors. DB: `profile` + `profile_facts`.

## `POST /api/profile/paste`

JSON `{ text: string }` — at least **20** characters after normalize. Returns `{ profile, structured }`. Same `applyCvToProfile` persistence as CV.

## `POST /api/profile/sample`

Loads fictional Ananya Rao. No request body required.

## `GET /api/profile/facts`

Returns `{ facts }`.

## `POST /api/profile/facts`

JSON `{ kind, text }`. **201** `{ fact }`. Kinds must match schema CHECK.

## `PATCH /api/profile/facts/[id]`

JSON `{ kind?, text? }`. **404** if missing.

## `DELETE /api/profile/facts/[id]`

Removes one fact row. **404** if missing. The main UI emphasizes CV + preferences rather than a full fact editor.

## `POST /api/profile/hydrate`

Accepts a `ProfileSnapshot` from the browser when serverless SQLite is empty; writes local profile then returns it.

---

## `POST /api/outreach`

**Body:** `{ founderId: string, variant?: number, profile?: ProfileSnapshot }`.

Optional `profile` is applied first (`applySnapshot`) so hosted demos can draft without a warm `/tmp` DB.

**Success:** `{ id, record, unchanged }`. **400** missing founderId / no profile / bad variant. **404** founder missing. **500** generation failure (e.g. ungrounded).

**DB:** insert or regenerate `outreach` (`overlap` or `conservative`).

## `GET /api/outreach/[id]`

`{ record }` or **404**.

## `PATCH /api/outreach/[id]`

**Body:** `{ subject?, body?, notes?, followUpOn?, status?, record? }`.

`record` upserts when the row is missing (hosted hydrate). `status` must be in `PATCHABLE_STATUSES` (`test_sent` forbidden). Transitions via `assertTransition`.

**400** invalid transition. **404** missing.

## `POST /api/outreach/[id]/send`

**Body:** `{ requestedTo?, record? }`.

Requires existing or upserted row, status **`approved`**.

| Outcome | HTTP | Effect |
| --- | --- | --- |
| Simulation, no SMTP | 200 | `test_sent`; `{ simulated: true }` |
| SMTP to allowlist | 200 | mail to `ALLOWED_TEST_EMAIL` only |
| Not approved / empty body | 400 | no status change |
| Bad/forbidden recipient | 403 | includes founder-inbox match |
| Missing draft | 404 | |
| SMTP failure | 502 | status unchanged |

Never delivers to `founders.email`.

## `POST /api/outreach/hydrate`

Restores drafts from a client snapshot into SQLite for the editor/tracker.

---

## Security rules (send)

1. Default `OUTREACH_MODE=simulation`.
2. `resolveRecipient`: empty `requestedTo` → simulation; non-empty must equal `ALLOWED_TEST_EMAIL`.
3. `assertTestInboxNotFounderContact` on SMTP path.
4. Generated bodies must not contain email addresses; denylist phrases rejected at render time. User-edited text is **not** re-run through `assertGrounded` on PATCH (operator responsibility).
