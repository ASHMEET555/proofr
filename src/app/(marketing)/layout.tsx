import Link from "next/link";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-col">
      <header className="border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm text-primary-foreground">
              Aa
            </span>
            Aagaz
          </Link>
          <nav className="flex items-center gap-2 text-sm">
            <Link href="/data-quality" className="hidden min-h-10 items-center rounded-lg px-3 text-muted-foreground hover:text-foreground sm:inline-flex">
              Data quality
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex min-h-10 items-center rounded-lg bg-primary px-4 font-medium text-primary-foreground"
            >
              Open workspace
            </Link>
          </nav>
        </div>
      </header>
      {children}
      <footer className="mt-auto border-t py-8 text-center text-xs text-muted-foreground">
        Proofr internship project · Evidence-backed sample · Simulation-only send by default
      </footer>
    </div>
  );
}