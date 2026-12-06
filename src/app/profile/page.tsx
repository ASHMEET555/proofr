import { connection } from "next/server";
import { ProfileEditor } from "@/components/profile-editor";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getUserProfile } from "@/lib/profile/repository";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  await connection();
  const profile = JSON.parse(JSON.stringify(getUserProfile())) as ReturnType<
    typeof getUserProfile
  >;

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-10">
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>
            Upload a CV or load the fictional Ananya Rao sample (assignment fixture only). Then rank
            startups on Discover.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileEditor initial={profile} />
        </CardContent>
      </Card>
    </main>
  );
}