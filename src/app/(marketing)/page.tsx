import {
  ArrowRight,
  Briefcase,
  CreditCard,
  Database,
  FileText,
  Layers,
  Lock,
  ShoppingCart,
  Sparkles,
  Zap,
} from "lucide-react";
import Link from "next/link";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";

/**
 * [module: landing] launch-ui-style landing page: hero, bento feature grid, CTA.
 * Swap the copy and sections for the product you're building — or delete the
 * whole (marketing) group and put your own root page back.
 */
export default function LandingPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-primary/10 to-transparent" />
        <div className="relative mx-auto flex max-w-4xl flex-col items-center gap-6 px-4 py-24 text-center sm:py-32">
          <Badge variant="secondary" className="gap-1">
            <Sparkles className="size-3" />
            RbD base template — every Tier 1 module in one repo
          </Badge>
          <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-6xl">
            Ship the whole site from one skeleton
          </h1>
          <p className="max-w-2xl text-lg text-balance text-muted-foreground">
            Next.js 16 · React 19 · tRPC · Drizzle · Tailwind v4 · Supabase.
            Landing, SaaS, docs, shop, and careers are pre-wired modules —
            delete what you don&apos;t need instead of building from scratch.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="lg">
              <Link href="/signup">
                Get started <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/docs">Read the docs</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Bento feature grid */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight">
            Batteries included, modules deletable
          </h2>
          <p className="mt-2 text-muted-foreground">
            Each capability lives in its own route group, schema file, and nav
            entry. Removing one is a folder delete, not a refactor.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <Card key={f.title} className={f.wide ? "sm:col-span-2" : ""}>
              <CardHeader>
                <f.icon className="mb-2 size-6 text-primary" />
                <CardTitle>{f.title}</CardTitle>
                <CardDescription>{f.description}</CardDescription>
              </CardHeader>
              {f.href && (
                <CardContent>
                  <Link
                    href={f.href}
                    className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                  >
                    Explore <ArrowRight className="size-3.5" />
                  </Link>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-24">
        <Card className="bg-primary text-primary-foreground">
          <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
            <h2 className="text-3xl font-semibold tracking-tight">
              Start deleting, not building
            </h2>
            <p className="max-w-xl opacity-90">
              Clone the repo, set your Supabase keys, and remove the modules
              your project doesn&apos;t need. The README has the deletion map.
            </p>
            <Button asChild size="lg" variant="secondary">
              <Link href="/signup">Create an account</Link>
            </Button>
          </CardContent>
        </Card>
      </section>
    </>
  );
}

const FEATURES: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  href?: string;
  wide?: boolean;
}[] = [
  {
    icon: Zap,
    title: "SaaS dashboard",
    description:
      "Auth-gated dashboard with teams, roles, and Stripe subscriptions — the saas-starter pattern on Supabase Auth.",
    href: "/dashboard",
    wide: true,
  },
  {
    icon: CreditCard,
    title: "Stripe billing",
    description:
      "Checkout, webhook, and customer-portal routes pre-wired for subscriptions and one-off payments.",
    href: "/pricing",
  },
  {
    icon: FileText,
    title: "Docs (fumadocs)",
    description: "MDX documentation site mounted at /docs with search.",
    href: "/docs",
  },
  {
    icon: ShoppingCart,
    title: "Shop",
    description:
      "Supabase-native storefront shell — catalog, cart, and orders with Stripe Checkout, no Shopify.",
    href: "/shop",
  },
  {
    icon: Briefcase,
    title: "Careers",
    description:
      "Jobs board (bordful pattern) backed by the same Postgres, not Airtable.",
    href: "/careers",
  },
  {
    icon: Lock,
    title: "Supabase auth",
    description:
      "SSR session refresh middleware, login/signup pages, protected routes.",
  },
  {
    icon: Database,
    title: "Drizzle + Postgres",
    description:
      "Typed schema per module with a shared multi-project table prefix.",
  },
  {
    icon: Layers,
    title: "tRPC + shadcn/ui",
    description:
      "End-to-end typesafe APIs and a vendored component library on Tailwind v4.",
    href: "/examples/trpc",
  },
];
