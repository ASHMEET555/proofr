import { readFileSync } from "node:fs";
import path from "node:path";
import { formatMatchArithmetic } from "../src/lib/email/facts";
import { loadStartupRows } from "../src/lib/matching/rank";
import { scoreStartupDetailed } from "../src/lib/matching/score";
import { profileFromCvText } from "../src/lib/profile/repository";

const cvPath = path.join(process.cwd(), "data", "samples", "ananya-rao", "cv.txt");
const text = readFileSync(cvPath, "utf8");
const profile = profileFromCvText(text);
const startups = loadStartupRows();

const ranked = startups
  .map((startup) => {
    const match = scoreStartupDetailed(profile, startup);
    return { startup, ...match };
  })
  .sort((a, b) => b.score - a.score || a.startup.name.localeCompare(b.startup.name));

function formatExample(index: number) {
  const row = ranked[index];
  if (!row) return "";
  const chips = row.chips.map((chip) => `${chip.label}: ${chip.detail}`).join(" | ");
  return `### Example ${index + 1}: ${row.startup.name}

Score: ${row.score.toFixed(4)}

Arithmetic: ${formatMatchArithmetic(row)}

Factors: ${chips}
`;
}

console.log(formatExample(0));
console.log(formatExample(1));
