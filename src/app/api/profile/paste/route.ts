import { jsonWithProfile } from "@/lib/profile/cookie";
import { applyCvToProfile } from "@/lib/profile/repository";
import { normalizeText, structureCvText } from "@/lib/profile/structured";
export const runtime = "nodejs";
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { text?: unknown };
    const text = typeof body.text === "string" ? normalizeText(body.text) : "";
    if (text.length < 20) return Response.json({ error: "Paste at least 20 characters of CV or bio text." }, { status: 400 });
    const structured = structureCvText(text);
    const profile = applyCvToProfile(text, "pasted-text.txt");
    return jsonWithProfile({ profile, structured: { fullName: structured.fullName, email: structured.email, skills: structured.skills, sections: structured.sections, factCount: structured.facts.length } });
  } catch (e) { return Response.json({ error: e instanceof Error ? e.message : String(e) }, { status: 400 }); }
}
