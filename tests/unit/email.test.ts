import { describe, expect, it } from "vitest";
import { descriptionExcerpt, firstNameFromPerson, renderEmail } from "../../src/lib/email/render";
import { firedOverlapFactors } from "../../src/lib/email/facts";
import { buildGenerationBundle } from "../../src/lib/email/facts";
import type { FounderRecord, StartupRecord } from "../../src/lib/founders/types";
import type { UserProfile } from "../../src/lib/profile/types";

const founder: FounderRecord = {
  id: "postman-abhinav-asthana",
  startupId: "postman",
  name: "Dr. Abhinav Asthana",
  role: "CEO",
  bio: "Founder bio",
  bioUrl: null,
  profileUrl: null,
  email: null,
  emailType: "none",
  confidence: "unknown",
  verificationStatus: "unknown",
  verificationDetail: null,
  contactSourceUrl: null,
  lastVerified: "2026-12-07",
};

const startup: StartupRecord = {
  id: "postman",
  name: "Postman",
  website: "https://postman.com",
  domain: "postman.com",
  industry: "developer-tools",
  description:
    "Postman is an API platform for building and using APIs across teams in Bangalore and beyond.",
  hqCity: "Bengaluru",
  hqRegion: null,
  foundedYear: null,
  stage: null,
  employeeCount: null,
  fundingNote: null,
  careersUrl: null,
  hiringNote: null,
  hiringSourceUrl: null,
  tags: ["api", "developer-tools"],
  sourceUrl: "https://postman.com",
  lastVerified: "2026-12-07",
};

function overlapProfile(): UserProfile {
  return {
    id: "local-user",
    fullName: "Ananya Rao",
    headline: "Full-stack engineer",
    cvText: "TypeScript React REST APIs",
    cvFilename: "cv.txt",
    goals: ["Join a startup building developer tools"],
    skills: ["TypeScript", "REST APIs", "API design"],
    industries: ["developer-tools"],
    locations: ["Bangalore"],
    updatedAt: "2026-12-07",
    facts: [
      {
        id: "fact-skill",
        kind: "skill",
        text: "TypeScript, REST APIs, API design",
        source: "cv",
        sortOrder: 0,
      },
      {
        id: "fact-project",
        kind: "project",
        text: "Open-source CLI for mocking HTTP APIs",
        source: "cv",
        sortOrder: 1,
      },
    ],
  };
}

function conservativeProfile(): UserProfile {
  return {
    id: "local-user",
    fullName: "Ananya Rao",
    headline: "B.Tech Computer Science",
    cvText: null,
    cvFilename: null,
    goals: ["zzqxq exploratory note"],
    skills: [],
    industries: ["consumer"],
    locations: ["zzqxq city"],
    updatedAt: "2026-12-07",
    facts: [
      {
        id: "edu-1",
        kind: "raw",
        text: "zzqxq exploratory note only",
        source: "cv",
        sortOrder: 0,
      },
    ],
  };
}

describe("email rendering", () => {
  it("uses overlap template with skill factor and passes grounding", () => {
    const email = renderEmail(overlapProfile(), founder, startup, 0);
    expect(email.templateId).toBe("overlap");
    expect(email.overlapFactor).toBe("skill");
    expect(email.body).toContain(descriptionExcerpt(startup.description));
    expect(email.body).not.toMatch(/@/);
    expect(email.body.toLowerCase()).not.toContain("we met");
  });

  it("uses conservative template without false relationship claims", () => {
    const insuranceStartup: StartupRecord = {
      ...startup,
      id: "acko",
      name: "ACKO",
      industry: "consumer",
      description: "ACKO builds digital insurance products for consumers in India.",
      tags: ["insurance"],
      hiringNote: null,
    };
    const email = renderEmail(conservativeProfile(), founder, insuranceStartup, 0);
    expect(email.templateId).toBe("conservative");
    expect(email.body.toLowerCase()).not.toContain("mutual friend");
    expect(email.body).not.toContain("I am writing because");
  });

  it("cycles overlap factors on regenerate when multiple fire", () => {
    const hiringStartup: StartupRecord = {
      ...startup,
      hiringNote: "Hiring backend engineers for API platform work.",
      hiringSourceUrl: "https://postman.com/careers",
    };
    const profile = overlapProfile();
    const bundle = buildGenerationBundle(profile, founder, hiringStartup);
    const fired = firedOverlapFactors(bundle.match);
    expect(fired).toContain("skill");
    expect(fired).toContain("hiring");
    const first = renderEmail(profile, founder, hiringStartup, 0);
    const second = renderEmail(profile, founder, hiringStartup, 1);
    expect(first.overlapFactor).not.toBe(second.overlapFactor);
  });

  it("keeps regeneration unchanged when only one overlap factor fires", () => {
    const profile: UserProfile = {
      ...overlapProfile(),
      cvText: null,
      facts: [],
      goals: ["internship"],
      locations: [],
    };
    const emailA = renderEmail(profile, founder, startup, 0);
    const emailB = renderEmail(profile, founder, startup, 1);
    expect(emailB.unchangedFromPreviousVariant).toBe(true);
    expect(emailA.body).toBe(emailB.body);
  });

  it("handles founder names and description excerpt rules", () => {
    expect(firstNameFromPerson("Dr. Abhinav Asthana")).toBe("Abhinav");
    expect(firstNameFromPerson("")).toBe("there");
    const long = "word ".repeat(80).trim();
    const excerpt = descriptionExcerpt(long, 240);
    expect(long.startsWith(excerpt)).toBe(true);
    expect(excerpt.length).toBeLessThanOrEqual(240);
    expect(excerpt).not.toMatch(/\s$/);
  });
});