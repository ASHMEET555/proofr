export const SKILL_ALIASES: Record<string, string> = {
  "react.js": "react", reactjs: "react", react: "react", "node.js": "node.js", nodejs: "node.js", "next.js": "next.js", nextjs: "next.js",
  postgresql: "postgresql", postgres: "postgresql", pytorch: "pytorch", "machine learning": "machine learning",
  "natural language processing": "nlp", nlp: "nlp", "computer vision": "computer vision", typescript: "typescript",
  javascript: "javascript", python: "python", java: "java", golang: "go", "go": "go", sql: "sql", spark: "spark",
  etl: "etl", figma: "figma", "c++": "c++", "c#": "c#", linux: "linux", kubernetes: "kubernetes", aws: "aws",
};
// Single-letter / ambiguous skills need explicit context; never bare-letter match.
const AMBIGUOUS = new Set(["c", "r", "go"]);

export function normalizeText(text: string): string {
  return text.replace(/ /g, " ").replace(/[•·▪]/g, "\n- ").replace(/\r\n/g, "\n").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}

export function normalizeSkill(raw: string): string | null {
  const key = raw.trim().toLowerCase();
  if (!key) return null;
  return SKILL_ALIASES[key] ?? (key.length > 1 ? key : null);
}

export function extractSkills(text: string): string[] {
  const lower = ` ${text.toLowerCase()} `;
  const out = new Set<string>();
  for (const [alias, canonical] of Object.entries(SKILL_ALIASES)) {
    if (AMBIGUOUS.has(alias)) {
      // Require language/tool context for ambiguous tokens.
      const ctx = new RegExp(`(language|proficient in|skilled in|using|with|programming in|skills|languages)[^\\n]{0,60}\\b${alias}\\b`, "i");
      const listToken = new RegExp(`(^|,)\\s*${alias}\\s*(,|$)`, "im");
      if (ctx.test(text) || listToken.test(text)) out.add(canonical);
      continue;
    }
    const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, "i").test(lower)) out.add(canonical);
  }
  return [...out].sort();
}

export type StructuredFact = { kind: string; text: string; category: string; sourceSection: string; evidence: string; confidence: "high" | "medium" | "low"; method: string };
const SECTIONS: Array<[RegExp, string]> = [
  [/^(summary|profile|objective)$/i, "raw"], [/^education$/i, "education"],
  [/^(experience|work experience|employment|internships?)$/i, "experience"],
  [/^projects?$/i, "project"], [/^(technical skills|skills|core competencies)$/i, "skill"],
  [/^(certifications?|achievements?|awards?|publications?|positions of responsibility|extracurricular activities|interests?)$/i, "achievement"],
];

export function isScannedOrLowText(text: string): boolean { return text.replace(/\s/g, "").length < 50; }

export function structureCvText(raw: string): { fullName: string | null; email: string | null; phone: string | null; facts: StructuredFact[]; skills: string[]; sections: string[] } {
  const text = normalizeText(raw);
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const email = text.match(/[\w.+-]+@[\w-]+\.[\w.]+/)?.[0] ?? null;
  const phone = text.match(/(?:\+?\d[\d\s-]{8,14}\d)/)?.[0] ?? null;
  const facts: StructuredFact[] = []; const sections: string[] = [];
  let current = "other"; let currentKind = "raw";
  let fullName: string | null = null;
  lines.forEach((line, i) => {
    const sec = SECTIONS.find(([re]) => re.test(line.replace(/:$/, "")));
    if (sec) { current = line.replace(/:$/, ""); currentKind = sec[1]; sections.push(current); return; }
    if (i === 0 && !sec && line.length < 60 && !email?.includes(line)) { fullName = line; return; }
    facts.push({ kind: currentKind, text: line, category: currentKind, sourceSection: current, evidence: line, confidence: current === "other" ? "low" : "medium", method: "section-rule" });
  });
  return { fullName, email, phone, facts, skills: extractSkills(text), sections };
}
