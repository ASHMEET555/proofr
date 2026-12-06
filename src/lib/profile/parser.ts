import { ALL_SECTION_RULES } from "./constants";
import type { FactKind, ParsedFact } from "./types";

function detectSection(line: string): FactKind | null {
  const trimmed = line.trim();
  if (!trimmed) return null;
  for (const rule of ALL_SECTION_RULES) {
    if (rule.pattern.test(trimmed)) {
      return rule.kind as FactKind;
    }
  }
  return null;
}

export function parseCvText(text: string): { fullName: string | null; headline: string | null; facts: ParsedFact[] } {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const nonEmpty = lines.map((line) => line.trim()).filter((line) => line.length > 0);
  if (nonEmpty.length === 0) {
    return { fullName: null, headline: null, facts: [] };
  }

  let fullName: string | null = null;
  let headline: string | null = null;
  let cursor = 0;
  if (!detectSection(nonEmpty[0])) {
    fullName = nonEmpty[0];
    cursor = 1;
    if (nonEmpty[1] && !detectSection(nonEmpty[1]) && nonEmpty[1].length < 120) {
      headline = nonEmpty[1];
      cursor = 2;
    }
  }

  const facts: ParsedFact[] = [];
  let currentKind: FactKind | null = null;
  let buffer: string[] = [];

  const flush = () => {
    if (!currentKind || buffer.length === 0) return;
    const chunk = buffer.join(" ").trim();
    if (chunk) facts.push({ kind: currentKind, text: chunk });
    buffer = [];
  };

  for (let i = cursor; i < nonEmpty.length; i++) {
    const section = detectSection(nonEmpty[i]);
    if (section) {
      flush();
      currentKind = section;
      continue;
    }
    if (!currentKind) {
      facts.push({ kind: "raw", text: nonEmpty[i] });
      continue;
    }
    buffer.push(nonEmpty[i]);
  }
  flush();

  if (facts.length === 0 && text.trim()) {
    facts.push({ kind: "raw", text: text.trim() });
  }

  return { fullName, headline, facts };
}

export function inferListsFromFacts(facts: ParsedFact[]): {
  skills: string[];
  goals: string[];
} {
  const skills = facts
    .filter((f) => f.kind === "skill")
    .flatMap((f) => f.text.split(/[,;•|]/))
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  const goals = facts
    .filter((f) => f.kind === "interest" || f.kind === "project")
    .map((f) => f.text.trim())
    .filter((t) => t.length > 0);
  return { skills, goals };
}