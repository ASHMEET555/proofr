import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AppNav } from "@/components/app-nav";
import { Toaster } from "@/components/ui/sonner";
import { dashboardCounts } from "@/lib/dashboard";
import "./globals.css";
const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
export const metadata: Metadata = { title: "Aagaz — Startup Outreach", description: "A local tool for finding Indian startup founders and drafting outreach." };
export const dynamic = "force-dynamic";
export default function RootLayout({ children }: LayoutProps<"/">) {
  let draftCount = 0;
  try { draftCount = dashboardCounts().drafts; } catch { draftCount = 0; }
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full">
        <AppNav draftCount={draftCount}>{children}</AppNav>
        <Toaster />
      </body>
    </html>
  );
}
