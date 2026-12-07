import { jsonWithProfile } from "@/lib/profile/cookie";
import { applyCvToProfile } from "@/lib/profile/repository";
import { extractCvText } from "@/lib/profile/extract";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return Response.json({ error: "Missing file field." }, { status: 400 });
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    const { text } = await extractCvText(buffer, file.name);
    if (!text.trim()) {
      return Response.json({ error: "No text could be extracted from that file." }, { status: 400 });
    }
    const profile = applyCvToProfile(text, file.name);
    return jsonWithProfile({ profile });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return Response.json({ error: message }, { status: 400 });
  }
}