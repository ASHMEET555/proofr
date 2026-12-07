import { describe, expect, it } from "vitest";
import { isFactKind } from "../../src/lib/profile/repository";

describe("profile fact validation", () => {
  it("accepts supported kinds", () => {
    for (const k of ["education","experience","skill","project","interest","achievement","raw"]) expect(isFactKind(k)).toBe(true);
  });
  it("rejects invalid kinds and empty values", () => {
    expect(isFactKind("hobby")).toBe(false);
    expect(isFactKind("")).toBe(false);
    expect(isFactKind(null)).toBe(false);
    expect(isFactKind(42)).toBe(false);
  });
});
// DB-level CRUD (create/edit/delete, 404, persistence, matching, historical fact IDs)
// is covered by Playwright E2E against an isolated SQLite DB in tests/e2e/outreach.spec.ts,
// which exercises the real HTTP routes without mutating the dev database.
