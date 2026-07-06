import Link from "next/link";

import { Button } from "~/components/ui/button";
import { getUser } from "~/lib/supabase/server";

/**
 * [spine] Shared top navigation. Each entry is tagged with the module it
 * belongs to — remove the entry when you delete the module.
 */
const NAV = [
  { href: "/pricing", label: "Pricing" }, // [module: saas]
  { href: "/shop", label: "Shop" }, // [module: shop]
  { href: "/docs", label: "Docs" }, // [module: docs]
  { href: "/careers", label: "Careers" }, // [module: careers]
  { href: "/live", label: "Live" }, // [module: live]
];

export async function SiteHeader() {
  const user = await getUser();

  return (
    <header className="sticky top-0 z-40 border-b border-border/40 bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="font-semibold tracking-tight">
            rbd-t3app
          </Link>
          <nav className="hidden items-center gap-4 text-sm sm:flex">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          {user ? (
            <Button asChild size="sm">
              <Link href="/dashboard">Dashboard</Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link href="/login">Sign in</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/signup">Get started</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
