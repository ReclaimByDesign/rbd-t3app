import Link from "next/link";

/** [spine] Shared footer. Trim module links when you delete modules. */
export function SiteFooter() {
  return (
    <footer className="border-t border-border/40">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row">
        <p>
          Built on the{" "}
          <a
            href="https://create.t3.gg"
            className="underline underline-offset-4 hover:text-foreground"
          >
            T3 stack
          </a>{" "}
          · RbD base template
        </p>
        <nav className="flex gap-4">
          <Link href="/docs" className="hover:text-foreground">
            Docs
          </Link>
          <Link href="/careers" className="hover:text-foreground">
            Careers
          </Link>
          <Link href="/examples/trpc" className="hover:text-foreground">
            tRPC example
          </Link>
        </nav>
      </div>
    </footer>
  );
}
