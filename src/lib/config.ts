import path from "node:path";

export function databasePath(): string {
  const configured = process.env.DATABASE_PATH?.trim();
  if (configured) return configured;
  if (process.env.VERCEL === "1") return "/tmp/aagaz.db";
  return "data/aagaz.db";
}

export function isVercelDeployment(): boolean {
  return process.env.VERCEL === "1";
}

export function resolveFromRoot(file: string): string {
  return path.isAbsolute(file)
    ? file
    : path.resolve(/*turbopackIgnore: true*/ process.cwd(), file);
}

export function outreachMode(): "simulation" | "smtp" {
  const mode = process.env.OUTREACH_MODE ?? "simulation";
  if (mode !== "simulation" && mode !== "smtp") {
    throw new Error(
      `OUTREACH_MODE must be simulation or smtp. Received ${mode}.`,
    );
  }
  return mode;
}
