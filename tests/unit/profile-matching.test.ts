import { describe, expect, it } from "vitest";
import { scoreStartup } from "../../src/lib/matching/score";
import { parseCvText } from "../../src/lib/profile/parser";
import { profileFromCvText } from "../../src/lib/profile/repository";

describe("cv parser", () => {
  it("reads name line then education section", () => {
    const parsed = parseCvText("Ananya Rao\nEducation\nIIT Madras");
    expect(parsed.fullName).toBe("Ananya Rao");
    expect(parsed.facts.some((f) => f.kind === "education" && f.text.includes("IIT"))).toBe(true);
  });

  it("stores one raw fact when no headings exist", () => {
    const parsed = parseCvText("Only one paragraph of CV text.");
    expect(parsed.facts).toEqual([{ kind: "raw", text: "Only one paragraph of CV text." }]);
  });
});

describe("matcher", () => {
  it("ranks developer-tools above unrelated industry for sample profile", () => {
    const profile = profileFromCvText("Skills\nTypeScript, React\nGoals\nAPI platforms");
    const high = scoreStartup(profile, {
      id: "postman",
      name: "Postman",
      website: "https://postman.com",
      industry: "developer-tools",
      description: "API platform for building and using APIs.",
      hqCity: "Bengaluru",
      hqRegion: null,
      hiringNote: null,
      tags: ["api", "developer-tools"],
    });
    const low = scoreStartup(profile, {
      id: "acko",
      name: "ACKO",
      website: "https://acko.com",
      industry: "consumer",
      description: "Digital insurance products.",
      hqCity: "Mumbai",
      hqRegion: null,
      hiringNote: null,
      tags: ["insurance"],
    });
    expect(high.score).toBeGreaterThan(low.score);
    expect(high.chips.some((c) => c.factor === "skill")).toBe(true);
  });
});