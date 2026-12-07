import { AppNav } from "@/components/app-nav";
import { dashboardCounts } from "@/lib/dashboard";

export const dynamic = "force-dynamic";

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  let draftCount = 0;
  try {
    draftCount = dashboardCounts().drafts;
  } catch {
    draftCount = 0;
  }
  return <AppNav draftCount={draftCount}>{children}</AppNav>;
}