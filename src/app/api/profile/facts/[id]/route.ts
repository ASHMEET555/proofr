import { jsonWithProfile } from "@/lib/profile/cookie";
import { deleteProfileFact, updateProfileFact } from "@/lib/profile/repository";
export const runtime = "nodejs";
type Props = { params: Promise<{ id: string }> };
export async function PATCH(request: Request, { params }: Props) {
  try {
    const { id } = await params;
    const body = (await request.json()) as Record<string, unknown>;
    const fact = updateProfileFact(id, { kind: body.kind, text: body.text });
    if (!fact) return Response.json({ error: "Fact not found." }, { status: 404 });
    return jsonWithProfile({ fact });
  } catch (e) { return Response.json({ error: e instanceof Error ? e.message : String(e) }, { status: 400 }); }
}
export async function DELETE(_request: Request, { params }: Props) {
  const { id } = await params;
  if (!deleteProfileFact(id)) return Response.json({ error: "Fact not found." }, { status: 404 });
  return jsonWithProfile({ ok: true });
}
