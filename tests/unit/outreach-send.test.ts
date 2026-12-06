import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { applySchema, closeDbForTests, getDb, openDatabase, withTransaction } from "../../src/lib/db/connection";
import { getOutreachById, patchOutreach } from "../../src/lib/outreach/repository";
import { sendOutreachDraft, type MailTransport } from "../../src/lib/outreach/send";
import { createOrRegenerateOutreach } from "../../src/lib/outreach/repository";
import { applyCvToProfile } from "../../src/lib/profile/repository";

const temps: string[] = [];
const env = { ...process.env };

afterEach(() => {
  closeDbForTests();
  process.env = { ...env };
  for (const dir of temps.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

function useTempDb(): void {
  const dir = mkdtempSync(path.join(tmpdir(), "aagaz-send-"));
  temps.push(dir);
  const file = path.join(dir, "app.db");
  process.env.DATABASE_PATH = file;
  process.env.OUTREACH_MODE = "simulation";
  process.env.ALLOWED_TEST_EMAIL = "tester@example.com";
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
      `INSERT INTO founders (id, startup_id, name, role, email) VALUES (?, ?, ?, ?, ?)`,
    ).run(
      "postman-abhinav-asthana",
      "postman",
      "Abhinav Asthana",
      "CEO",
      "founder@postman.com",
    );
  });
  applyCvToProfile(
    "Ananya Rao\nSkills\nTypeScript, REST APIs\nGoals\nJoin a developer tools startup",
    "cv.txt",
  );
}

describe("sendOutreachDraft", () => {
  it("returns not_found for an unknown outreach id", async () => {
    useTempDb();
    const result = await sendOutreachDraft("missing-id", null);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.kind).toBe("not_found");
  });

  it("blocks lookalike requestedTo without changing status", async () => {
    useTempDb();
    const { record } = createOrRegenerateOutreach("postman-abhinav-asthana", 0);
    patchOutreach(record.id, { status: "ready" });
    patchOutreach(record.id, { status: "approved" });
    const result = await sendOutreachDraft(record.id, "tester@example.co");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.kind).toBe("forbidden");
    expect(getOutreachById(record.id)?.status).toBe("approved");
  });

  it("simulation send requires approved status and sets test_sent", async () => {
    useTempDb();
    const { record } = createOrRegenerateOutreach("postman-abhinav-asthana", 0);
    let result = await sendOutreachDraft(record.id, null);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.kind).toBe("bad_request");

    patchOutreach(record.id, { status: "ready" });
    result = await sendOutreachDraft(record.id, null);
    expect(result.ok).toBe(false);

    patchOutreach(record.id, { status: "ready" });
    patchOutreach(record.id, { status: "approved" });
    let transportCalls = 0;
    const transport: MailTransport = {
      sendMail: async () => {
        transportCalls += 1;
        throw new Error("should not be called");
      },
    };
    result = await sendOutreachDraft(record.id, null, transport);
    expect(result.ok).toBe(true);
    expect(transportCalls).toBe(0);
    if (result.ok) {
      expect(result.mode).toBe("simulation");
      expect(getOutreachById(record.id)?.status).toBe("test_sent");
    }
  });

  it("blocks founder recipient without changing approved status", async () => {
    useTempDb();
    const { record } = createOrRegenerateOutreach("postman-abhinav-asthana", 0);
    patchOutreach(record.id, { status: "ready" });
    patchOutreach(record.id, { status: "approved" });
    const result = await sendOutreachDraft(record.id, "founder@postman.com");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.kind).toBe("forbidden");
    expect(getOutreachById(record.id)?.status).toBe("approved");
  });

  it("smtp send uses allowlist only", async () => {
    useTempDb();
    process.env.OUTREACH_MODE = "smtp";
    process.env.SMTP_HOST = "smtp.example.com";
    const { record } = createOrRegenerateOutreach("postman-abhinav-asthana", 0);
    patchOutreach(record.id, { status: "ready" });
    patchOutreach(record.id, { status: "approved" });

    let receivedTo = "";
    let calls = 0;
    const okTransport: MailTransport = {
      sendMail: async (options) => {
        calls += 1;
        receivedTo = options.to;
      },
    };
    const ok = await sendOutreachDraft(record.id, null, okTransport);
    expect(ok.ok).toBe(true);
    expect(calls).toBe(1);
    expect(receivedTo).toBe("tester@example.com");
  });

  it("smtp failure keeps approved status unchanged", async () => {
    useTempDb();
    process.env.OUTREACH_MODE = "smtp";
    process.env.SMTP_HOST = "smtp.example.com";
    const { record } = createOrRegenerateOutreach("postman-abhinav-asthana", 0);
    patchOutreach(record.id, { status: "ready" });
    patchOutreach(record.id, { status: "approved" });
    const fail = await sendOutreachDraft(record.id, null, {
      sendMail: async () => {
        throw new Error("smtp down");
      },
    });
    expect(fail.ok).toBe(false);
    if (!fail.ok) expect(fail.kind).toBe("smtp_error");
    expect(getOutreachById(record.id)?.status).toBe("approved");
  });

  it("persists notes and follow-up dates", () => {
    useTempDb();
    const { record } = createOrRegenerateOutreach("postman-abhinav-asthana", 0);
    const updated = patchOutreach(record.id, {
      notes: "Follow up next week",
      followUpOn: "2026-12-20",
    });
    expect(updated.notes).toBe("Follow up next week");
    expect(updated.followUpOn).toBe("2026-12-20");
    const reloaded = getOutreachById(record.id);
    expect(reloaded?.notes).toBe("Follow up next week");
  });
});