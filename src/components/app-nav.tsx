"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Overview" },
  { href: "/profile", label: "My Profile" },
  { href: "/discover", label: "Discover Founders" },
  { href: "/outreach", label: "Outreach" },
  { href: "/data-quality", label: "Data Quality" },
];

export function AppNav() {
  const pathname = usePathname();

  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-6 py-4 md:flex-row md:items-center md:justify-between">
        <Link href="/" className="text-sm font-semibold tracking-[0.18em] uppercase">
          Aagaz
        </Link>
        <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
          {links.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={`${link.label}:${link.href}`}
                href={link.href}
                className={active ? "text-foreground font-medium" : "hover:text-foreground"}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}