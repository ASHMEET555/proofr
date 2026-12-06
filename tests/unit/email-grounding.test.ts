import { describe, expect, it } from "vitest";
import {
  assertGrounded,
  containsDenylistedClaim,
  containsEmailAddress,
  normalizeResidual,
} from "../../src/lib/email/grounding";
import { emailTemplateGlue, renderEmail } from "../../src/lib/email/render";
import type { FounderRecord, StartupRecord } from "../../src/lib/founders/types";
import type { UserProfile } from "../../src/lib/profile/types";

const founder = {
  id: "f1",
  startupId: "s1",
  name: "Alex Kim",
  role: "CEO",
} as FounderRecord;

const startup = {
  id: "s1",
  name: "Acme",
  industry: "software",
  description: "Acme builds tools for teams.",
  tags: ["tools"],
} as StartupRecord;

describe("grounding", () => {
  it("accepts rendered conservative emails", () => {
    const profile = {
      id: "local-user",
      fullName: "Pat Lee",
      headline: "engineer",
      cvText: null,
      cvFilename: null,
      goals: ["zzqxq topic"],
      skills: [],
      industries: ["software"],
      locations: ["zzqxq"],
      updatedAt: null,
      facts: [],
    } satisfies UserProfile;
    const email = renderEmail(profile, founder, startup, 0);
    assertGrounded(email.body, email.usedFactTexts, emailTemplateGlue());
  });

  it("rejects ungrounded leftovers", () => {
    expect(() =>
      assertGrounded("Hello Alex, we met at a conference.", ["Alex"], ["Hello "]),
    ).toThrow(/Ungrounded/);
  });

  it("detects email addresses and denylisted claims", () => {
    expect(containsEmailAddress("write me at test@example.com")).toBe(true);
    expect(containsDenylistedClaim("We met at a meetup")).toBe(true);
    expect(normalizeResidual("  , !  ")).toBe("");
  });
});