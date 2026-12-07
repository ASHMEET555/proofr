import { applySnapshot, jsonWithProfile } from "@/lib/profile/cookie";
import type { ProfileSnapshot } from "@/lib/profile/snapshot";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ProfileSnapshot;
    if (!body || typeof body !== "object") {
      return jsonWithProfile({ error: "Missing profile snapshot." }, { status: 400 });
    }
    const profile = applySnapshot(body);
    return jsonWithProfile({ profile });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return jsonWithProfile({ error: message }, { status: 400 });
  }
}