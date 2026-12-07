import { connection } from "next/server";
import { ProfileEditor } from "@/components/profile-editor";
import { getUserProfile } from "@/lib/profile/repository";
import { profileCompletion } from "@/lib/dashboard";
export const dynamic = "force-dynamic";
export default async function ProfilePage() {
  await connection();
  const profile = JSON.parse(JSON.stringify(getUserProfile())) as ReturnType<typeof getUserProfile>;
  const c = profileCompletion(profile);
  return (
    <main className="aagaz-page mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">My Profile</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight">Build your professional profile</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Add your experience and interests to find founders relevant to your journey. Fictional Ananya Rao sample is an assignment fixture only.</p>
      <div className="mt-4 flex items-center gap-3 text-sm"><span className="tabular font-medium">{c.percent}% complete</span><div className="h-2 w-48 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={c.percent} aria-valuemin={0} aria-valuemax={100}><div className="h-full bg-primary transition-all" style={{ width: `${c.percent}%` }} /></div>{profile?.updatedAt && <span className="text-muted-foreground">Saved · updated {profile.updatedAt}</span>}</div>
      <div className="mt-6 rounded-2xl border bg-card p-5 shadow-sm sm:p-6"><ProfileEditor initial={profile} /></div>
    </main>
  );
}
