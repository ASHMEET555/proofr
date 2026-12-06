import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { applySchema, closeDbForTests, getDb, openDatabase, withTransaction } from "../../src/lib/db/connection";
import {
  createOrRegenerateOutreach,
  getOutreachByFounderId,
  patchOutreach,
} from "../../src/lib/outreach/repository";
import { applyCvToProfile } from "../../src/lib/profile/repository";

const temps: string[] = [];

afterEach(() => {
  closeDbForTests();
  for (const dir of temps.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

function useTempDb(): void {
  const dir = mkdtempSync(path.join(tmpdir(), "aagaz-outreach-"));
  temps.push(dir);
  const file = path.join(dir, "app.db");
  process.env.DATABASE_PATH = file;
  closeDbForTests();
  const db = openDatabase(file);
  applySchema(db);
  db.close();
  closeDbForTests();

  const live = getDb();
  withTransaction(live, () => {
    live.prepare(
      `INSERT INTO startups (
        id, name, website, domain, industry, description, tags_json, source_url, last_verified
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      "postman",
      "Postman",
      "https://postman.com",
      "postman.com",
      "developer-tools",
      "Postman is an API platform for building APIs.",
      JSON.stringify(["api"]),
      "https://postman.com",
      "2026-12-07",
    );
    live.prepare(
      `INSERT INTO founders (id, startup_id, name, role) VALUES (?, ?, ?, ?)`,
    ).run("postman-abhinav-asthana", "postman", "Abhinav Asthana", "CEO");
  });

  applyCvToProfile(
    "Ananya Rao\nSkills\nTypeScript, REST APIs\nGoals\nJoin a developer tools startup",
    "cv.txt",
  );
}

describe("outreach persistence", () => {
  it("creates one draft per founder and persists edits", () => {
    useTempDb();
    const first = createOrRegenerateOutreach("postman-abhinav-asthana", 0);
    const second = createOrRegenerateOutreach("postman-abhinav-asthana", 0);
    expect(first.record.id).toBe(second.record.id);
    expect(getOutreachByFounderId("postman-abhinav-asthana")?.id).toBe(first.record.id);

    const updated = patchOutreach(first.record.id, {
      subject: "Edited subject",
      body: "Edited body with no email address.",
      status: "ready",
    });
    expect(updated.subject).toBe("Edited subject");
    expect(updated.status).toBe("ready");
    expect(updated.factIds).toEqual(first.record.factIds);
  });

  it("rejects missing founders", () => {
    useTempDb();
    expect(() => createOrRegenerateOutreach("missing-founder", 0)).toThrow(/Founder not found/);
  });

  it("rejects invalid status transitions", () => {
    useTempDb();
    const { record } = createOrRegenerateOutreach("postman-abhinav-asthana", 0);
    expect(() => patchOutreach(record.id, { status: "approved" })).toThrow(/Invalid status transition/);
  });

  it("rejects unsupported status transitions", () => {
    useTempDb();
    const { record } = createOrRegenerateOutreach("postman-abhinav-asthana", 0);
    expect(() => patchOutreach(record.id, { status: "test_sent" })).toThrow(/test_sent/);
  });
});