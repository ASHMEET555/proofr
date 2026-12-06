import { afterEach, describe, expect, it } from "vitest";
import {
  assertTestInboxNotFounderContact,
  isSingleValidEmailSyntax,
  resolveRecipient,
} from "../../src/lib/outreach/guard";

const env = { ...process.env };

afterEach(() => {
  process.env = { ...env };
});

function setupSimulation(allow = "me@example.com") {
  process.env.OUTREACH_MODE = "simulation";
  process.env.ALLOWED_TEST_EMAIL = allow;
  process.env.SMTP_HOST = "";
}

function setupSmtp(allow = "me@example.com", host = "smtp.example.com") {
  process.env.OUTREACH_MODE = "smtp";
  process.env.ALLOWED_TEST_EMAIL = allow;
  process.env.SMTP_HOST = host;
}

describe("resolveRecipient", () => {
  it("blocks founder and unknown external emails when provided", () => {
    setupSimulation("safe@example.com");
    expect(resolveRecipient("founder@startup.com").mode).toBe("blocked");
    expect(resolveRecipient("other@example.com").mode).toBe("blocked");
  });

  it("blocks lookalike addresses and accepts exact allowlist case-insensitively", () => {
    setupSimulation("safe@example.com");
    expect(resolveRecipient("SAFE@example.com").mode).toBe("simulation");
    expect(resolveRecipient("safe@example.co").mode).toBe("blocked");
  });

  it("rejects multiple, comma, semicolon, newline, and display-name formats", () => {
    setupSimulation("a@b.com");
    expect(resolveRecipient("a@b.com,c@d.com").mode).toBe("blocked");
    expect(resolveRecipient("a@b.com;c@d.com").mode).toBe("blocked");
    expect(resolveRecipient("a@b.com\nc@d.com").mode).toBe("blocked");
    expect(resolveRecipient("Name <a@b.com>").mode).toBe("blocked");
    expect(isSingleValidEmailSyntax("Name <a@b.com>")).toBe(false);
  });

  it("allows empty requested recipient in simulation with to null", () => {
    setupSimulation("");
    const result = resolveRecipient(null);
    expect(result).toEqual({ mode: "simulation", to: null });
  });

  it("blocks smtp without allowlist or host", () => {
    setupSmtp("", "");
    expect(resolveRecipient(null).mode).toBe("blocked");
    setupSmtp("me@example.com", "");
    expect(resolveRecipient(null).mode).toBe("blocked");
  });

  it("returns configured test inbox for valid smtp configuration", () => {
    setupSmtp("me@example.com", "smtp.example.com");
    expect(resolveRecipient(null)).toEqual({ mode: "test", to: "me@example.com" });
  });

  it("blocks when test inbox matches a founder contact", () => {
    const blocked = assertTestInboxNotFounderContact("press@unacademy.com", [
      "press@unacademy.com",
    ]);
    expect(blocked?.mode).toBe("blocked");
  });
});