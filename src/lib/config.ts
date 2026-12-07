import path from "node:path";

export function isVercelDeployment(): boolean {
  const flag = process.env.VERCEL?.trim();
  return Boolean(flag && flag !== "0" && flag.toLowerCase() !== "false");
}

export function databasePath(): string {
  const configured = process.env.DATABASE_PATH?.trim();
  // Lambda /var/task is read-only. DATABASE_PATH=data/aagaz.db from .env.example
  // must not win on Vercel or SQLite cannot create the file.
  if (isVercelDeployment()) {
    if (configured?.startsWith("/tmp/")) return configured;
    return "/tmp/aagaz.db";
  }
  if (configured) return configured;
  return "data/aagaz.db";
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
