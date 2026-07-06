import { CheckCircle2, XCircle } from "lucide-react";
import { notFound } from "next/navigation";

import { Badge } from "~/components/ui/badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import { env } from "~/env";
import { db } from "~/server/db";

export const metadata = { title: "Debug" };
export const dynamic = "force-dynamic";

/**
 * [spine] Non-production debug dashboard: which modules are configured, is the
 * database reachable, what runtime are we on. 404s in production unless
 * DEBUG_PAGE=1 is set (useful on Vercel preview deployments).
 */
export default async function DebugPage() {
  const enabled = env.NODE_ENV !== "production" || env.DEBUG_PAGE === "1";
  if (!enabled) notFound();

  let dbOk = false;
  let dbError = "";
  try {
    await db.execute("select 1");
    dbOk = true;
  } catch (e) {
    dbError = e instanceof Error ? e.message.slice(0, 120) : "unknown error";
  }

  const checks: { name: string; scope: string; ok: boolean; hint: string }[] = [
    {
      name: "Database",
      scope: "[spine]",
      ok: dbOk,
      hint: dbOk ? "select 1 ok" : dbError,
    },
    {
      name: "Supabase auth",
      scope: "[spine]",
      ok: Boolean(
        env.NEXT_PUBLIC_SUPABASE_URL && env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      ),
      hint: "NEXT_PUBLIC_SUPABASE_URL + ANON_KEY",
    },
    {
      name: "Stripe",
      scope: "[module: saas + shop]",
      ok: Boolean(env.STRIPE_SECRET_KEY),
      hint: "STRIPE_SECRET_KEY (+ STRIPE_WEBHOOK_SECRET for webhooks)",
    },
    {
      name: "Stripe webhook",
      scope: "[module: saas + shop]",
      ok: Boolean(env.STRIPE_WEBHOOK_SECRET),
      hint: "STRIPE_WEBHOOK_SECRET",
    },
    {
      name: "Resend email",
      scope: "[spine]",
      ok: Boolean(env.RESEND_API_KEY),
      hint: "RESEND_API_KEY + EMAIL_FROM",
    },
    {
      name: "YouTube live",
      scope: "[module: live]",
      ok: Boolean(env.YOUTUBE_API_KEY && env.NEXT_PUBLIC_LIVE_CHANNEL_ID),
      hint: "YOUTUBE_API_KEY + NEXT_PUBLIC_LIVE_CHANNEL_ID",
    },
    {
      name: "Live comments",
      scope: "[module: live]",
      ok: Boolean(env.LIVE_COMMENTS_PASSWORD),
      hint: "LIVE_COMMENTS_PASSWORD",
    },
  ];

  return (
    <section className="mx-auto grid max-w-3xl gap-6 px-4 py-12">
      <Card>
        <CardHeader>
          <CardTitle>Debug dashboard</CardTitle>
          <CardDescription>
            NODE_ENV: <Badge variant="outline">{env.NODE_ENV}</Badge> · site:{" "}
            <code>{env.NEXT_PUBLIC_SITE_URL}</code> · Not linked from anywhere —
            visit /debug directly. 404s in production unless{" "}
            <code>DEBUG_PAGE=1</code>.
          </CardDescription>
        </CardHeader>
      </Card>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Check</TableHead>
            <TableHead>Scope</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Requires</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {checks.map((c) => (
            <TableRow key={c.name}>
              <TableCell className="font-medium">{c.name}</TableCell>
              <TableCell className="font-mono text-xs text-muted-foreground">
                {c.scope}
              </TableCell>
              <TableCell>
                {c.ok ? (
                  <span className="flex items-center gap-1 text-green-600">
                    <CheckCircle2 className="size-4" /> ok
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <XCircle className="size-4" /> unconfigured
                  </span>
                )}
              </TableCell>
              <TableCell className="text-xs text-muted-foreground">
                {c.hint}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <p className="text-sm text-muted-foreground">
        More tooling: React Query devtools (bottom corner in dev) · tRPC
        loggerLink (console, dev) · <code>createDebugger()</code> from{" "}
        <code>~/lib/debug</code> · <code>pnpm db:studio</code> · MCP servers in{" "}
        <code>.mcp.json</code> (Next DevTools + Playwright).
      </p>
    </section>
  );
}
