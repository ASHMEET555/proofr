import Link from "next/link";

const links = [
  { href: "/", label: "Home" },
  { href: "/profile", label: "Profile" },
  { href: "/discover", label: "Discover" },
  { href: "/outreach", label: "Outreach" },
];

export function SiteNav() {
  return (
    <header className="border-b">
      <div className="mx-auto flex w-full max-w-5xl items-center gap-6 px-6 py-4">
        <Link href="/" className="text-sm font-semibold tracking-wide">
          Aagaz
        </Link>
        <nav className="flex flex-wrap gap-4 text-sm text-muted-foreground">
          {links.map((link) => (
            <Link key={`${link.label}:${link.href}`} href={link.href} className="hover:text-foreground">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}