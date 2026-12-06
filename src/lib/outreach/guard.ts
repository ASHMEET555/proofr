import { outreachMode } from "../config";
import {
  allowedTestEmail,
  smtpHost,
} from "../config-outreach";

export type SendResolution =
  | { mode: "blocked"; reason: string }
  | { mode: "simulation"; to: null }
  | { mode: "test"; to: string };

const SIMPLE_EMAIL = /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/i;

export function normalizeEmailForCompare(value: string): string {
  return value.trim().toLowerCase();
}

export function isSingleValidEmailSyntax(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.includes("\n") || trimmed.includes("\r")) return false;
  if (trimmed.includes(",") || trimmed.includes(";")) return false;
  if (trimmed.includes("<") || trimmed.includes(">")) return false;
  if (/\s/.test(trimmed) && !trimmed.includes("@")) return false;
  return SIMPLE_EMAIL.test(trimmed);
}

export function resolveRecipient(requestedTo: string | null | undefined): SendResolution {
  const requested = requestedTo?.trim() ?? "";
  const allowlist = allowedTestEmail();

  if (requested) {
    if (!isSingleValidEmailSyntax(requested)) {
      return { mode: "blocked", reason: "Invalid recipient format." };
    }
    if (!allowlist) {
      return { mode: "blocked", reason: "ALLOWED_TEST_EMAIL is not configured." };
    }
    if (normalizeEmailForCompare(requested) !== normalizeEmailForCompare(allowlist)) {
      return { mode: "blocked", reason: "Recipient is not the configured test inbox." };
    }
  }

  let mode: "simulation" | "smtp";
  try {
    mode = outreachMode();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { mode: "blocked", reason: message };
  }

  if (mode === "simulation") {
    return { mode: "simulation", to: null };
  }

  if (!allowlist) {
    return { mode: "blocked", reason: "ALLOWED_TEST_EMAIL is required for SMTP mode." };
  }
  if (!smtpHost()) {
    return { mode: "blocked", reason: "SMTP_HOST is required for SMTP mode." };
  }
  if (!isSingleValidEmailSyntax(allowlist)) {
    return { mode: "blocked", reason: "ALLOWED_TEST_EMAIL is not a valid email address." };
  }

  return { mode: "test", to: allowlist.trim() };
}

export function assertTestInboxNotFounderContact(
  testInbox: string,
  founderEmails: string[],
): SendResolution | null {
  const normalized = normalizeEmailForCompare(testInbox);
  const hit = founderEmails.some(
    (email) => email && normalizeEmailForCompare(email) === normalized,
  );
  if (hit) {
    return {
      mode: "blocked",
      reason: "ALLOWED_TEST_EMAIL matches a founder contact in the database.",
    };
  }
  return null;
}