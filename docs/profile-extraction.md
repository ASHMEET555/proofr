# Profile extraction

Pipeline: file or paste → text → section rules → `profile` / `profile_facts` → matching and email facts.

There is **no in-app OCR**. `unpdf` reads an embedded text layer. Scanned PDFs fail closed.

## Input paths

| Path | Entry | Extractor |
| --- | --- | --- |
| PDF | `POST /api/profile/cv` | `unpdf` `extractText` |
| DOCX | same | `mammoth.extractRawText` |
| TXT | same | UTF-8 |
| Paste | `POST /api/profile/paste` | raw string, minimum 20 characters |
| Sample | `POST /api/profile/sample` | bundled Ananya Rao text |
| Preferences | `PUT /api/profile` | JSON fields only |

Max upload **5 MB**. Other extensions → error.

## Processing

1. **Size and type check** — `extractCvText` in `src/lib/profile/extract.ts`.
2. **Text layer** — PDF via `getDocumentProxy`; DOCX via mammoth.
3. **Scan guard** — `isScannedOrLowText`: fewer than 50 non-whitespace characters throws. If `tesseract` is on PATH, the message tells the user to run **OCRmyPDF** *outside* the app and re-upload. The process does not call Tesseract on the buffer.
4. **Normalize** — `normalizeText`: bullets to lines, collapse whitespace (`structured.ts`).
5. **Sections** — heading regex: Summary, Education, Experience, Projects, Skills, Achievements/Interests, etc.
6. **Name** — first short line if it is not an email.
7. **Skills** — alias table (`react.js` → `react`). Ambiguous tokens (`c`, `r`, `go`) need surrounding language context.
8. **Facts** — each remaining line becomes a `profile_facts` row with `kind` from the current section and `source = cv`.
9. **Persist** — `applyCvToProfile` overwrites CV-derived facts; PUT updates name/skills/goals/industries/locations.

Email and phone may be detected in structured output for display logic; generated outreach **strips email addresses** from the body.

## Output shape (synthetic)

Input (plain text, **fictional**):

```text
Ananya Rao
Education
B.Tech Computer Science, Example Institute
Experience
Intern, APIs and developer tools
Skills
TypeScript, React, REST APIs
Projects
Campus job board
```

Expected structured result (illustrative):

| Field | Value |
| --- | --- |
| fullName | Ananya Rao |
| skills | typescript, react, rest apis (after alias/normalize) |
| facts.education | B.Tech Computer Science, Example Institute |
| facts.experience | Intern, APIs and developer tools |
| facts.project | Campus job board |
| facts.skill | TypeScript, React, REST APIs |

Kinds allowed in SQL: `education`, `experience`, `skill`, `project`, `interest`, `achievement`, `raw`. Method tag in structured facts: `section-rule`. Confidence is `medium` inside a known section, `low` in “other”.

## False inference

- No silent fill of employers, GPAs, or skills that are not in the text or alias table.
- First-line name heuristic can mis-parse unusual CVs; the user can edit name/headline.
- Facts are **lines**, not a full NER graph.

## Errors

| Condition | Behaviour |
| --- | --- |
| No file | 400 |
| Empty extract | 400 |
| Scanned PDF | 400 with OCR-preprocess instructions |
| > 5 MB | 400 |
| Bad type | 400 |

## Tests

`tests/unit/ingest-profile.test.ts`, `profile-facts.test.ts`. Demo PDF generator: `npm run sample:pdf` (`pdf-lib`).
