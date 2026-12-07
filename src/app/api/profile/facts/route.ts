import { jsonWithProfile } from "@/lib/profile/cookie";
import { createProfileFact, listProfileFacts } from "@/lib/profile/repository";
export const runtime = "nodejs";
export async function GET() { return jsonWithProfile({ facts: listProfileFacts() }); }
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const fact = createProfileFact({ kind: body.kind, text: body.text });
    return jsonWithProfile({ fact }, { status: 201 });
  } catch (e) { return Response.json({ error: e instanceof Error ? e.message : String(e) }, { status: 400 }); }
}
