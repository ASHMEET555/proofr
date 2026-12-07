import { applySnapshot } from "@/lib/profile/cookie";
import type { ProfileSnapshot } from "@/lib/profile/snapshot";
import { upsertOutreachRecord, type OutreachRecord } from "@/lib/outreach/repository";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      profile?: ProfileSnapshot | null;
      records?: OutreachRecord[];
    };
    if (body.profile && typeof body.profile === "object") {
      applySnapshot(body.profile);
    }
    const records = Array.isArray(body.records) ? body.records : [];
    const saved = records
      .filter((row) => row && typeof row.id === "string" && typeof row.founderId === "string")
      .map((row) => upsertOutreachRecord(row));
    return Response.json({ ok: true, count: saved.length });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return Response.json({ error: message }, { status: 400 });
  }
}