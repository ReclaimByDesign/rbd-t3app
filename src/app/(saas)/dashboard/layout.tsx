import { CreditCard, LayoutDashboard, Users } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

import { Button } from "~/components/ui/button";
import { getUser, isSupabaseConfigured } from "~/lib/supabase/server";

/**
 * [module: saas] Auth-gated dashboard shell with sidebar.
 * Middleware already redirects signed-out visitors; this re-checks server-side.
 */
export default async function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  if (!isSupabaseConfigured()) {
    return (
      <div className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-3 p-6 text-center">
        <h1 className="text-2xl font-semibold">Supabase not configured</h1>
        <p className="text-muted-foreground">
          The dashboard needs auth. Set <code>NEXT_PUBLIC_SUPABASE_URL</code>{" "}
          and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in <code>.env</code>,
          then restart the dev server.
        </p>
        <Button asChild variant="outline">
          <Link href="/">Back home</Link>
        </Button>
      </div>
    );
  }

  const user = await getUser();
  if (!user) redirect("/login?next=/dashboard");

  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-56 flex-col border-r border-border/40 bg-muted/30 p-4 sm:flex">
        <Link href="/" className="mb-6 font-semibold tracking-tight">
          rbd-t3app
        </Link>
        <nav className="grid gap-1 text-sm">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-muted"
            >
              <item.icon className="size-4" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto grid gap-2">
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          <form action="/auth/signout" method="POST">
            <Button
              type="submit"
              variant="outline"
              size="sm"
              className="w-full"
            >
              Sign out
            </Button>
          </form>
        </div>
      </aside>
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}

const NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/team", label: "Team", icon: Users },
  { href: "/dashboard/billing", label: "Billing", icon: CreditCard },
] as const;
