import { connection } from "next/server";
import { ProfileEditor } from "@/components/profile-editor";
import { getUserProfile } from "@/lib/profile/repository";
export const dynamic = "force-dynamic";
export default async function ProfilePage() {
  await connection();
  const profile = JSON.parse(JSON.stringify(getUserProfile())) as ReturnType<typeof getUserProfile>;
  return (
    <main className="aagaz-page mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">My Profile</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight">Build your professional profile</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Add your experience and interests to find founders relevant to your journey. Fictional Ananya Rao sample is an assignment fixture only.</p>
      <div className="mt-6 rounded-2xl border bg-card p-5 shadow-sm sm:p-6"><ProfileEditor initial={profile} /></div>
    </main>
  );
}
