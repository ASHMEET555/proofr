import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { rankStartups } from "../src/lib/matching/rank";
import { dataCoverage, scoreStartupDetailed } from "../src/lib/matching/score";
import { startupRowFromRecord } from "../src/lib/matching/startup-row";
import { loadStartupRows } from "../src/lib/matching/rank";
import { profileFromCvText } from "../src/lib/profile/repository";

const dir = path.join(process.cwd(), "tests/fixtures/profiles");
const golden = JSON.parse(readFileSync(path.join(dir, "golden.json"), "utf8")) as { relevance: Record<string, string[]> };
const rows = loadStartupRows();
let p5hits = 0, p5total = 0, p10hits = 0, labelled = 0;
for (const file of readdirSync(dir).filter((f) => f.endsWith(".txt")).sort()) {
  const id = file.replace(".txt", "");
  const profile = profileFromCvText(readFileSync(path.join(dir, file), "utf8"));
  const ranked = rankStartups(profile);
  console.log(`\n## ${id} (${profile.fullName ?? "unknown"})`);
  ranked.slice(0, 10).forEach((r, i) => {
    const cov = dataCoverage(r.startup);
    console.log(`${i + 1}. ${r.startup.name} score=${r.score.toFixed(3)} coverage=${cov.coverage} missing=${cov.missing.join("|") || "none"} chips=${r.chips.map((c) => c.factor).join(",") || "none"}`);
  });
  const rel = golden.relevance[id];
  if (rel?.length) {
    labelled++;
    const top5 = ranked.slice(0, 5).map((r) => r.startup.id); const top10 = ranked.slice(0, 10).map((r) => r.startup.id);
    p5hits += rel.filter((x) => top5.includes(x)).length; p5total += Math.min(5, rel.length);
    p10hits += rel.filter((x) => top10.includes(x)).length;
    console.log(`golden: P@5 ${rel.filter((x) => top5.includes(x)).length}/${Math.min(5, rel.length)} P@10 ${rel.filter((x) => top10.includes(x)).length}/${rel.length} (labelled relevant only; unlabelled ≠ irrelevant)`);
  }
}
const withDesc = rows.filter((r) => r.description.trim().length >= 40).length;
console.log(`\nDataset: ${rows.length} startups, adequate descriptions ${withDesc}/${rows.length}`);
if (p5total) console.log(`Aggregate labelled Precision@5=${(p5hits / p5total).toFixed(3)} Precision@10 proxy=${(p10hits / Math.max(1, labelled * 10)).toFixed(3)} over ${labelled} labelled profiles — small manually labelled set, not a benchmark claim.`);
void scoreStartupDetailed; void startupRowFromRecord;
