import { createOrRegenerateOutreach } from "@/lib/outreach/repository";
import { applySnapshot } from "@/lib/profile/cookie";
import type { ProfileSnapshot } from "@/lib/profile/snapshot";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    if (body.profile && typeof body.profile === "object") {
      applySnapshot(body.profile as ProfileSnapshot);
    }
    const founderId = typeof body.founderId === "string" ? body.founderId.trim() : "";
    if (!founderId) {
      return Response.json({ error: "founderId is required." }, { status: 400 });
    }
    const variantRaw = body.variant ?? 0;
    if (typeof variantRaw !== "number" || !Number.isInteger(variantRaw) || variantRaw < 0) {
      return Response.json({ error: "variant must be a non-negative integer." }, { status: 400 });
    }

    const { record, unchanged } = createOrRegenerateOutreach(founderId, variantRaw);
    return Response.json({ id: record.id, record, unchanged });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message === "Founder not found.") {
      return Response.json({ error: message }, { status: 404 });
    }
    if (message === "Create a profile before drafting outreach.") {
      return Response.json({ error: message }, { status: 400 });
    }
    return Response.json({ error: message }, { status: 500 });
  }
}