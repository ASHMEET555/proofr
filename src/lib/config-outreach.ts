export function allowedTestEmail(): string {
  return process.env.ALLOWED_TEST_EMAIL?.trim() ?? "";
}

export function smtpHost(): string {
  return process.env.SMTP_HOST?.trim() ?? "";
}

export function smtpPort(): number {
  const raw = process.env.SMTP_PORT?.trim();
  const port = raw ? Number(raw) : 587;
  return Number.isFinite(port) ? port : 587;
}

export function smtpUser(): string {
  return process.env.SMTP_USER?.trim() ?? "";
}

export function smtpPass(): string {
  return process.env.SMTP_PASS ?? "";
}