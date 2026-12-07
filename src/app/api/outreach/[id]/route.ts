import { getOutreachById, patchOutreach, upsertOutreachRecord, type OutreachRecord } from "@/lib/outreach/repository";

export const runtime = "nodejs";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const record = getOutreachById(id);
  if (!record) return Response.json({ error: "Not found." }, { status: 404 });
  return Response.json({ record });
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as Record<string, unknown>;
    if (!getOutreachById(id) && body.record && typeof body.record === "object") {
      upsertOutreachRecord(body.record as OutreachRecord);
    }
    const record = patchOutreach(id, {
      subject: typeof body.subject === "string" ? body.subject : undefined,
      body: typeof body.body === "string" ? body.body : undefined,
      notes:
        typeof body.notes === "string" ? body.notes : body.notes === null ? null : undefined,
      followUpOn:
        typeof body.followUpOn === "string"
          ? body.followUpOn
          : body.followUpOn === null
            ? null
            : undefined,
      status: typeof body.status === "string" ? body.status : undefined,
    });
    return Response.json({ record });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message === "Outreach draft not found.") {
      return Response.json({ error: message }, { status: 404 });
    }
    if (message.includes("Invalid status transition")) {
      return Response.json({ error: message }, { status: 400 });
    }
    return Response.json({ error: message }, { status: 400 });
  }
}