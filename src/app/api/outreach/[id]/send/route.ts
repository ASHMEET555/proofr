import { sendOutreachDraft } from "@/lib/outreach/send";
import { getOutreachById, upsertOutreachRecord, type OutreachRecord } from "@/lib/outreach/repository";

export const runtime = "nodejs";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  let requestedTo: string | undefined;
  try {
    const body = (await request.json()) as Record<string, unknown>;
    requestedTo =
      typeof body.requestedTo === "string" ? body.requestedTo : undefined;
    if (body.record && typeof body.record === "object" && !getOutreachById(id)) {
      upsertOutreachRecord(body.record as OutreachRecord);
    }
  } catch {
    requestedTo = undefined;
  }

  const result = await sendOutreachDraft(id, requestedTo ?? null);
  if (!result.ok) {
    const status =
      result.kind === "not_found"
        ? 404
        : result.kind === "forbidden"
          ? 403
          : result.kind === "smtp_error"
            ? 502
            : 400;
    return Response.json({ error: result.message }, { status });
  }

  return Response.json({
    record: result.record,
    mode: result.mode,
    message: result.message,
    simulated: result.mode === "simulation",
  });
}