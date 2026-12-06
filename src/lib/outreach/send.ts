import { outreachMode } from "../config";
import { getDb } from "../db/connection";
import { assertTestInboxNotFounderContact, resolveRecipient, type SendResolution } from "./guard";
import { getOutreachById, type OutreachRecord } from "./repository";
import { markOutreachTestSent } from "./repository";

export type MailTransport = {
  sendMail(options: { to: string; subject: string; text: string }): Promise<void>;
};

export type SendResult =
  | { ok: true; mode: "simulation" | "smtp"; record: OutreachRecord; message: string }
  | { ok: false; kind: "not_found" | "bad_request" | "forbidden" | "smtp_error"; message: string };

export function listFounderContactEmails(): string[] {
  const rows = getDb()
    .prepare(`SELECT email FROM founders WHERE email IS NOT NULL AND TRIM(email) != ''`)
    .all() as Array<{ email: string }>;
  return rows.map((row) => String(row.email));
}

export async function sendOutreachDraft(
  outreachId: string,
  requestedTo: string | null | undefined,
  transport?: MailTransport,
): Promise<SendResult> {
  const record = getOutreachById(outreachId);
  if (!record) {
    return { ok: false, kind: "not_found", message: "Outreach draft not found." };
  }

  if (record.status !== "approved") {
    return {
      ok: false,
      kind: "bad_request",
      message: "Only approved drafts can be sent. Approve the email first.",
    };
  }

  if (!record.subject.trim() || !record.body.trim()) {
    return { ok: false, kind: "bad_request", message: "Subject and body are required." };
  }

  const resolution = resolveRecipient(requestedTo);
  if (resolution.mode === "blocked") {
    return { ok: false, kind: "forbidden", message: resolution.reason };
  }

  const founderEmails = listFounderContactEmails();
  if (resolution.mode === "test") {
    const founderBlock = assertTestInboxNotFounderContact(resolution.to, founderEmails);
    if (founderBlock?.mode === "blocked") {
      return { ok: false, kind: "forbidden", message: founderBlock.reason };
    }
  }

  const mode = outreachMode();
  if (mode === "simulation" && resolution.mode === "simulation") {
    const updated = markOutreachTestSent(outreachId);
    return {
      ok: true,
      mode: "simulation",
      record: updated,
      message: "Simulation successful. No email was delivered.",
    };
  }

  if (mode === "smtp" && resolution.mode === "test") {
    const mailer = transport ?? (await createNodemailerTransport());
    try {
      await mailer.sendMail({
        to: resolution.to,
        subject: record.subject,
        text: record.body,
      });
      const updated = markOutreachTestSent(outreachId);
      return {
        ok: true,
        mode: "smtp",
        record: updated,
        message: "Test email sent to your configured test inbox.",
      };
    } catch {
      return {
        ok: false,
        kind: "smtp_error",
        message: "SMTP delivery failed. Status was not changed.",
      };
    }
  }

  return { ok: false, kind: "bad_request", message: "Send mode mismatch." };
}

async function createNodemailerTransport(): Promise<MailTransport> {
  const nodemailer = await import("nodemailer");
  const { smtpHost, smtpPass, smtpPort, smtpUser, allowedTestEmail } = await import(
    "../config-outreach"
  );
  const transporter = nodemailer.createTransport({
    host: smtpHost(),
    port: smtpPort(),
    secure: smtpPort() === 465,
    auth: smtpUser() ? { user: smtpUser(), pass: smtpPass() } : undefined,
  });
  return {
    async sendMail(options) {
      await transporter.sendMail({
        from: smtpUser() || allowedTestEmail(),
        to: options.to,
        subject: options.subject,
        text: options.text,
      });
    },
  };
}

export function previewResolution(requestedTo: string | null | undefined): SendResolution {
  return resolveRecipient(requestedTo);
}