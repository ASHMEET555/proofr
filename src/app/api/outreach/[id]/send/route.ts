import { sendOutreachDraft } from "@/lib/outreach/send";

export const runtime = "nodejs";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  let requestedTo: string | undefined;
  try {
    const body = (await request.json()) as Record<string, unknown>;
    requestedTo =
      typeof body.requestedTo === "string" ? body.requestedTo : undefined;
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