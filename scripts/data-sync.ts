import { randomUUID } from "node:crypto";
import { getDb } from "../src/lib/db/connection";
import { getSource, SOURCE_REGISTRY } from "../src/lib/ingest/scrape/adapters";
import { fetchPage } from "../src/lib/ingest/scrape/fetch";
import { extractFoundersFromText, sameDomainLinks, stripHtml } from "../src/lib/ingest/scrape/html";
import { upsertCompany, upsertFounder, type IngestStats } from "../src/lib/ingest/scrape/persist";

const args = process.argv.slice(2);
const flag = (n: string) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const sourceId = flag("--source") ?? "yc";
const limit = Number(flag("--limit") ?? "20");
const dryRun = args.includes("--dry-run");
const enrichOnly = args.includes("--enrich-only");
const today = new Date().toISOString().slice(0, 10);

async function main() {
  const source = getSource(sourceId);
  if (!source) { console.error(`Unknown source ${sourceId}. Known: ${SOURCE_REGISTRY.map((s) => s.id).join(", ")}`); process.exit(1); }
  const db = getDb();
  db.prepare("INSERT OR REPLACE INTO ingestion_sources (id,name,kind,base_url,robots_url,policy_status,policy_notes,last_run_at) VALUES (?,?,?,?,?,?,?,?)")
    .run(source.id, source.name, "portfolio", source.baseUrl, `${source.baseUrl}/robots.txt`, source.policyStatus, source.policyNotes, today);
  const runId = randomUUID();
  db.prepare("INSERT INTO ingestion_runs (id,source_id,started_at,status,dry_run) VALUES (?,?,?,?,?)").run(runId, source.id, new Date().toISOString(), "running", dryRun ? 1 : 0);
  const stats: IngestStats = { discovered: 0, newCompanies: 0, existingCompanies: 0, foundersExtracted: 0, verified: 0, needsReview: 0, duplicatesSkipped: 0, failedPages: 0 };
  try {
    let companies: ReturnType<typeof source.parse> = [];
    if (!enrichOnly) {
      for (const url of source.startUrls) {
        try { const page = await fetchPage(url, { delayMs: 500 }); companies.push(...source.parse(page.text, url)); }
        catch (e) { stats.failedPages++; console.error(`[fail] ${url}: ${e instanceof Error ? e.message : e}`); }
      }
    } else {
      companies = (db.prepare("SELECT name, website, source_url AS sourceUrl FROM startups").all() as Array<Record<string, string>>)
        .map((r) => ({ name: r.name, website: r.website, description: null, location: null, country: null, batch: null, industry: null, sourceUrl: r.sourceUrl }));
    }
    companies = companies.slice(0, limit);
    stats.discovered = companies.length;
    for (const company of companies) {
      let startupId = "";
      if (dryRun) { console.log(`[dry-run] company ${company.name} (${company.website ?? company.sourceUrl})`); }
      else { const r = upsertCompany(db, company, source.id, today); startupId = r.id; if (r.created) stats.newCompanies++; else stats.existingCompanies++; }
      if (!company.website) continue;
      // Enrich: homepage + up to 5 same-domain founder pages
      try {
        const home = await fetchPage(company.website, { delayMs: 300 });
        const candidates = [company.website, ...sameDomainLinks(home.text, company.website, ["about", "team", "founder", "leadership", "company", "our-team"]).slice(0, 5)];
        for (const url of [...new Set(candidates)].slice(0, 6)) {
          try {
            const page = url === company.website ? home : await fetchPage(url, { delayMs: 300 });
            const founders = extractFoundersFromText(stripHtml(page.text));
            for (const f of founders) {
              stats.foundersExtracted++;
              if (dryRun) console.log(`[dry-run] founder ${f.name} (${f.role}) @ ${company.name} — ${url}`);
              else if (upsertFounder(db, startupId, f, url, today) === "created") stats.verified++; else stats.duplicatesSkipped++;
            }
          } catch (e) { stats.failedPages++; console.error(`[fail] ${url}: ${e instanceof Error ? e.message : e}`); }
        }
      } catch (e) { stats.failedPages++; console.error(`[fail] ${company.website}: ${e instanceof Error ? e.message : e}`); }
    }
    db.prepare("UPDATE ingestion_runs SET finished_at=?, status='done', stats_json=? WHERE id=?").run(new Date().toISOString(), JSON.stringify(stats), runId);
    console.log(`Source: ${source.name}\nCompanies discovered: ${stats.discovered}\nNew companies: ${stats.newCompanies}\nExisting companies: ${stats.existingCompanies}\nFounder identities extracted: ${stats.foundersExtracted}\nVerified founders: ${stats.verified}\nNeeds review: ${stats.needsReview}\nDuplicates skipped: ${stats.duplicatesSkipped}\nFailed pages: ${stats.failedPages}${dryRun ? "\n(dry-run: no DB writes for companies/founders)" : ""}`);
  } catch (e) {
    db.prepare("UPDATE ingestion_runs SET finished_at=?, status='failed', stats_json=? WHERE id=?").run(new Date().toISOString(), JSON.stringify(stats), runId);
    throw e;
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
