import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { extractFoundersFromText, stripHtml } from "../../src/lib/ingest/scrape/html";
import { parseRobots, robotsAllows } from "../../src/lib/ingest/scrape/robots";
import { slugify } from "../../src/lib/ingest/scrape/persist";
import { normalizeText, extractSkills, structureCvText, isScannedOrLowText } from "../../src/lib/profile/structured";
import { profileFromCvText } from "../../src/lib/profile/repository";
import { rankStartups } from "../../src/lib/matching/rank";
import { dataCoverage } from "../../src/lib/matching/score";

describe("robots", () => {
  it("honors disallow", () => {
    const r = "User-agent: *\nDisallow: /private/";
    expect(robotsAllows(r, "https://x.com/private/a")).toBe(false);
    expect(robotsAllows(r, "https://x.com/about")).toBe(true);
    expect(parseRobots(r).disallowed).toEqual(["/private/"]);
  });
});

describe("founder extraction", () => {
  it("extracts explicit founders, not CEO-only", () => {
    const text = "Founded by Jane Doe and John Smith. Jane Doe, Co-founder. Bob Ray is CEO.";
    const names = extractFoundersFromText(text).map((f) => f.name);
    expect(names).toContain("Jane Doe");
    expect(names).not.toContain("Bob Ray");
  });
  it("handles malformed html", () => {
    expect(stripHtml("<div><p>Hello <b>world")).toContain("Hello");
    expect(extractFoundersFromText("")).toEqual([]);
  });
  it("slug dedupe key stable", () => { expect(slugify("Acme AI!")).toBe("acme-ai"); });
});

describe("structured CV", () => {
  it("normalizes aliases without single-letter false positives", () => {
    expect(extractSkills("Used React.js and NodeJS with PostgreSQL. I can go fast.")).toEqual(expect.arrayContaining(["react", "node.js", "postgresql"]));
    expect(extractSkills("I go to work in a car")).not.toContain("go");
  });
  it("detects sections incl uppercase content and pasted text", () => {
    const s = structureCvText("Alex Rao\nalex@example.com\nSKILLS\nPython, PyTorch\nPROJECTS\nVision model in PyTorch");
    expect(s.email).toBe("alex@example.com");
    expect(s.skills).toContain("pytorch");
    expect(s.facts.some((f) => f.sourceSection.toLowerCase().includes("skill"))).toBe(true);
  });
  it("flags scanned low text", () => { expect(isScannedOrLowText("tiny")).toBe(true); expect(isScannedOrLowText("x".repeat(100))).toBe(false); });
  it("normalize handles bullets", () => { expect(normalizeText("a • b")).toContain("b"); });
});

describe("profile fixtures matching differentiation", () => {
  const dir = path.join(process.cwd(), "tests/fixtures/profiles");
  const expectations = JSON.parse(readFileSync(path.join(dir, "expectations.json"), "utf8")) as Record<string, { skills: string[] }>;
  it("12+ fixtures produce expected normalized skills", () => {
    const files = Object.keys(expectations);
    expect(files.length).toBeGreaterThanOrEqual(12);
    for (const id of files) {
      const cv = readFileSync(path.join(dir, `${id}.txt`), "utf8");
      const got = extractSkills(cv);
      for (const s of expectations[id].skills) expect(got, id).toContain(s);
    }
  });
  it("different profiles rank differently and deterministically", () => {
    const a = profileFromCvText(readFileSync(path.join(dir, "fintech-candidate.txt"), "utf8"));
    const b = profileFromCvText(readFileSync(path.join(dir, "healthtech-candidate.txt"), "utf8"));
    const ra1 = rankStartups(a).slice(0, 5).map((r) => r.startup.id).join(",");
    const ra2 = rankStartups(a).slice(0, 5).map((r) => r.startup.id).join(",");
    const rb = rankStartups(b).slice(0, 5).map((r) => r.startup.id).join(",");
    expect(ra1).toBe(ra2);
    expect(ra1).not.toBe(rb);
  });
  it("coverage separate from score", () => {
    const cov = dataCoverage({ id: "x", name: "X", website: "https://x.com", industry: "ai", description: "short", hqCity: null, hqRegion: null, hiringNote: null, tags: [] });
    expect(cov.coverage).toBeLessThan(1); expect(cov.missing).toContain("hiring information");
  });
});
