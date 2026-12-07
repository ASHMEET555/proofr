import { jsonWithProfile } from "@/lib/profile/cookie";
import { getUserProfile, updateUserProfile } from "@/lib/profile/repository";
import { INDUSTRIES } from "@/lib/ingest/constants";

export const runtime = "nodejs";

export async function GET() {
  return jsonWithProfile({ profile: getUserProfile() });
}

export async function PUT(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const allowed = new Set<string>(INDUSTRIES);
    const industries =
      Array.isArray(body.industries) && body.industries.every((v) => typeof v === "string")
        ? body.industries.filter((v): v is (typeof INDUSTRIES)[number] => allowed.has(v))
        : undefined;
    const profile = updateUserProfile({
      fullName: typeof body.fullName === "string" ? body.fullName : body.fullName === null ? null : undefined,
      headline: typeof body.headline === "string" ? body.headline : body.headline === null ? null : undefined,
      goals: Array.isArray(body.goals) ? body.goals.filter((g): g is string => typeof g === "string") : undefined,
      skills: Array.isArray(body.skills)
        ? body.skills.filter((g): g is string => typeof g === "string")
        : undefined,
      industries,
      locations: Array.isArray(body.locations)
        ? body.locations.filter((g): g is string => typeof g === "string")
        : undefined,
    });
    return jsonWithProfile({ profile });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return jsonWithProfile({ error: message }, { status: 400 });
  }
}