import { AppNav } from "@/components/app-nav";
import { ProfileBridge } from "@/components/profile-bridge";
import { dashboardCounts } from "@/lib/dashboard";
import { restoreProfileFromCookie } from "@/lib/profile/cookie";

export const dynamic = "force-dynamic";

export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  try {
    await restoreProfileFromCookie();
  } catch {
    // Cookie hydrate must not take down the shell.
  }
  let draftCount = 0;
  try {
    draftCount = dashboardCounts().drafts;
  } catch {
    draftCount = 0;
  }
  return (
    <AppNav draftCount={draftCount}>
      <ProfileBridge />
      {children}
    </AppNav>
  );
}