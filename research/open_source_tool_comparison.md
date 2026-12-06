# Open-source tool comparison

Access date: 6 December 2026. Choices below are the ones Phase 0 and Phase 1 actually installed, plus the ones rejected for a stated reason.

## PDF text: unpdf and PyMuPDF

`unpdf` is MIT. It wraps PDF.js, documents Node.js 24, and has no native compile step. The profile phase will use it for digital PDFs.

PyMuPDF extracts PDF text well and is often faster, but the open-source license is AGPL unless you buy a commercial license. An internship repo that others can clone should not take that dependency for a text extract the user can also type. It is not installed.

`pdfplumber` (MIT) was the other Python option. It would require a second runtime. Node is already the app runtime, so the parser stays in Node.

## Database: node:sqlite, better-sqlite3, PostgreSQL

`node:sqlite` (`DatabaseSync`) is built into Node.js 24.22.1. On this machine `SELECT 1` and `PRAGMA foreign_keys = ON` succeed with no extra install. The database is one file, `data/aagaz.db`. That matches a local demo and a few dozen companies.

`better-sqlite3` is a common choice and is what many Drizzle examples use. It compiles a native addon. On Windows that often needs a C++ toolchain. It was not installed.

PostgreSQL is the right server once there are many users. This assignment is one user on one laptop. A database server would be extra setup and still free only if run locally. It was not installed.

Drizzle ORM documents `node:sqlite` on the `drizzle-orm@rc` line. The stable driver docs still center on `better-sqlite3`. An RC ORM was not added. Queries are SQL in `src/lib/db`.

`@types/node` 24.19.4 does not ship `node:sqlite` types. `src/types/node-sqlite.d.ts` declares the methods this app uses: `exec`, `prepare`, `run`, `get`, `all`, and `close`.

## Email copy: templates and Ollama

Ollama is not installed. A small local model can rewrite prose and can also invent a shared school or a working inbox. The planned generator is a template whose slots accept only stored facts, with a deterministic score beside it. No model package is a dependency of Phase 0 or Phase 1. If a later phase adds a model, it stays optional and the template path must still run.

## Tests: Vitest and Playwright

Vitest runs the loader, the connection, and the transaction tests in Node, against temporary database files. It does not touch `data/aagaz.db`.

Playwright is the planned browser test for the full click-path. The browser binary was not installed in this phase, and there is no product flow to click yet. It will be added when that flow exists.

## CSV

`csv-parse` 7 is the parser. It is MIT and handles quoted commas. Invalid rows fail the seed. They are not skipped.

## Cost and limits

Every library above is free to install. The limit of `node:sqlite` is that a serverless host will not keep the file. This project is local on purpose. The limit of templates is voice, not truthfulness. The limit of skipping PyMuPDF is that odd PDF layouts may need the user to edit facts by hand.
