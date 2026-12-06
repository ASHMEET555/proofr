import { readFileSync } from "node:fs";
import path from "node:path";
import { applyCvToProfile } from "@/lib/profile/repository";

export const runtime = "nodejs";

export async function POST() {
  try {
    const file = path.join(process.cwd(), "data", "samples", "ananya-rao", "cv.txt");
    const text = readFileSync(file, "utf8");
    const profile = applyCvToProfile(text, "ananya-rao-cv.txt");
    return Response.json({ profile });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return Response.json({ error: message }, { status: 500 });
  }
}