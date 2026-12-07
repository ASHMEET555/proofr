import fs from "node:fs";
import path from "node:path";
import {
  AlignmentType,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
} from "docx";

function p(text: string, opts?: { bold?: boolean; spacingAfter?: number }) {
  return new Paragraph({
    spacing: { after: opts?.spacingAfter ?? 200 },
    children: [new TextRun({ text, bold: opts?.bold })],
  });
}

function h(level: (typeof HeadingLevel)[keyof typeof HeadingLevel], text: string) {
  return new Paragraph({ text, heading: level, spacing: { after: 160, before: 240 } });
}

const doc = new Document({
  title: "Aagaz — Methodology",
  description: "Proofr internship submission methodology",
  sections: [
    {
      properties: {},
      children: [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 400 },
          children: [
            new TextRun({ text: "Aagaz", bold: true, size: 48 }),
          ],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 400 },
          children: [
            new TextRun({
              text: "Evidence-based startup discovery and founder outreach — methodology",
              italics: true,
              size: 24,
            }),
          ],
        }),
        p(
          "Prepared for Proofr Tech Internship submission. Dataset figures: 30 startups, 61 founders, 237 evidence rows (npm run data:report, December 2026). Ananya Rao is a fictional demo profile.",
          { spacingAfter: 320 },
        ),

        h(HeadingLevel.HEADING_1, "1. Approach"),
        p(
          "Indian students and early-career engineers need a way to find named founders at Indian technology companies and write a short, factual note. Mapped does this commercially with a large graph and LLM drafts. Aagaz is a local, single-user desk: a sourced CSV directory, a CV-derived profile, a weighted scorer, template emails, and a send path that cannot reach a founder inbox.",
        ),
        p(
          "The assignment asked for data collection, matching, drafts, and a write-up. We implemented a working product: Next.js, SQLite, and deterministic code. We did not build bulk mail, open tracking, or multi-tenant SaaS. Journey: profile → discover → founder evidence → draft → ready → approve → simulate send → tracker.",
        ),
        p("Trade-off: a small evidence-backed sample over an unverified large list."),

        h(HeadingLevel.HEADING_1, "2. Data sourcing"),
        p(
          "Companies were kept only when an official page (about, leadership, team, contact, or press on the company domain) named a person and a role and supported an India headquarters or founding office. Pages were read on 7 December 2026.",
        ),
        p(
          "Required evidence: startup website and description; founder name and role. Optional fields (city, year, email) carry their own evidence URL. Duplicates fail validation. npm run db:seed upserts the directory and keeps profile and outreach.",
        ),
        p(
          "Counts after 30-company load: startups 30, founders 61, websites 30, evidence 237. Publicly confirmed emails 4 (role inboxes). Unknown/none contacts 57. Hiring notes 0. Required evidence coverage 100%.",
        ),
        p(
          "Final sprint additions (official pages): Cashfree Payments, Kissflow, Dukaan, InMobi, Freshworks, Delhivery.",
        ),
        p(
          "Rejected when the official page did not qualify: Razorpay (no named founders on about), Groww, CRED, many 403/timeouts, BrowserStack (founders named, India office not stated). News sites were not used as fact sources except on the company domain.",
        ),

        h(HeadingLevel.HEADING_1, "3. Email-finding method"),
        p(
          "Addresses are stored only if printed on the company site. Role inboxes (press@, support@, india@) are labelled role, not personal. Inference (first.last@domain) requires two public personal addresses showing a pattern; this sample has 0 inferred. LinkedIn scraping and SMTP mailbox probing are excluded.",
        ),
        p(
          "Confidence labels: publicly_confirmed, domain_valid, inferred, unverified, invalid, unknown. MX (DNS resolveMx) means the domain has mail exchangers; it does not prove an individual mailbox exists.",
        ),
        p(
          "Sample: 4 publicly confirmed role addresses (Upstox support, Unacademy press, Kissflow india@, Dukaan press@). 0 personal. Roughly 93% of people have no public address in this dataset.",
        ),
        p(
          "Cost per 1,000 founders — commercial benchmarks (verify live before buying): Hunter, ZeroBounce, NeverBounce, and Apollo marketing pages typically quote tens to low hundreds of USD per thousand credits (access reviewed 6 December 2026). This project spent $0 on those APIs. Human research for ~30 companies is the real cost.",
        ),

        h(HeadingLevel.HEADING_1, "4. Matching and personalisation"),
        p(
          "Weights (src/lib/matching/weights.ts): skill 0.30, industry 0.20, token 0.15, goal 0.15, location 0.10, hiring 0.10. Each factor is 0–1; total is weighted sum. Missing inputs score 0. Sort: score descending, then name. A score is not a reply probability.",
        ),
        p("Worked examples (fictional Ananya Rao vs directory):"),
        p(
          "Postman 0.3694 — skill 0.1045×0.3=0.0313; industry 1×0.2=0.2000; token 0.1045×0.15=0.0157; goal 0.1489×0.15=0.0223; location 1×0.1=0.1000; hiring 0.",
        ),
        p(
          "Hasura 0.3548 — skill 0.0833×0.3=0.0250; industry 1×0.2=0.2000; token 0.0833×0.15=0.0125; goal 0.1154×0.15=0.0173; location 1×0.1=0.1000; hiring 0.",
        ),
        p(
          "Overlap emails when skill, token, or hiring > 0. Conservative emails do not invent a connection. assertGrounded strips used facts; leftover claims fail generation. Regeneration rotates overlap via variant. Fact IDs stay on the outreach row when the user edits text.",
        ),

        h(HeadingLevel.HEADING_1, "5. Tools and AI used"),
        p(
          "Cursor (Grok) wrote and edited code. Exa read official pages. Stack: Next.js 16.5, React 19, TypeScript, Tailwind 4, shadcn/ui, node:sqlite, csv-parse, unpdf, mammoth, Vitest, Playwright, pdf-lib (demo CV), Nodemailer (optional SMTP to allowlisted inbox only), Git/GitHub.",
        ),
        p("Matching and emails are not LLM calls. No Ollama and no paid generative API in the product runtime."),

        h(HeadingLevel.HEADING_1, "6. Tech stack and architecture"),
        p(
          "Monolithic Next.js App Router. Server Components read SQLite; Route Handlers mutate. Domain modules: ingest, profile, matching, email, outreach, founders.",
        ),
        p("Data flow (text diagram): CSV → db seed → SQLite; CV upload → profile → weighted scorer ← SQLite → Discover → Founder page → template + grounding → outreach row → send guard → simulation or optional SMTP allowlist."),
        p(
          "Rejected: Python sidecar, PostgreSQL, Prisma, embeddings, paid LLMs, better-sqlite3. node:sqlite on Node 24 keeps one runtime.",
        ),

        h(HeadingLevel.HEADING_1, "7. Costs"),
        p(
          "Actual cash: $0 for APIs, DB, email, hosting (local). Cursor/Exa are existing author tools, not billed in-repo. Labour is the main cost. Commercial email find/verify: see section 3. Future multi-user would need auth, Postgres-class DB, backups — not built.",
        ),

        h(HeadingLevel.HEADING_1, "8. Limitations and trade-offs"),
        p(
          "Thirty companies is the assignment floor, not a market map. Hiring notes 0. Most emails unknown. PDF extraction needs a text layer. Token overlap is crude. No LLM rewriting. No reply detection or open tracking. Single-user local-first. Profile facts are not individually edited in UI. Playwright e2e uses a temp database.",
        ),

        h(HeadingLevel.HEADING_1, "9. Beyond the product (brownie points)"),
        p(
          "Priority as founding engineer: (1) grow evidence-backed India sample, (2) hiring-signal URLs, (3) career-fit ranking, (4) stronger CV parsing, (5) embeddings only when dataset size justifies, (6) human-approved LLM assist, (7) outreach analytics, (8) multi-user later with privacy, (9) no mailbox probing. Expand verified data before models.",
        ),

        p("Repository: Aagaz (Proofr assignment). Submission form: https://tally.so/r/KplXXz", {
          spacingAfter: 120,
        }),
      ],
    },
  ],
});

async function main() {
  const outDir = path.join(process.cwd(), "docs", "submission");
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, "Aagaz_Methodology.docx");
  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(outPath, buffer);
  console.log(`Wrote ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});