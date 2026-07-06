import Link from "next/link";
import { redirect } from "next/navigation";

import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { isStripeConfigured } from "~/lib/stripe";
import { getUser } from "~/lib/supabase/server";
import { getTeamForUser } from "~/server/saas";

export const metadata = { title: "Billing" };
export const dynamic = "force-dynamic";

/** [module: saas] Subscription status + Stripe customer portal entry. */
export default async function BillingPage() {
  const user = await getUser();
  if (!user) redirect("/login?next=/dashboard/billing");

  let team: Awaited<ReturnType<typeof getTeamForUser>> = null;
  try {
    team = await getTeamForUser(user.id);
  } catch {
    // db unreachable — fall through to unconfigured state
  }

  const stripeReady = isStripeConfigured();

  return (
    <div className="grid max-w-2xl gap-6">
      <h1 className="text-2xl font-semibold tracking-tight">Billing</h1>
      <Card>
        <CardHeader>
          <CardTitle>{team?.team.planName ?? "Free plan"}</CardTitle>
          <CardDescription>
            {team?.team.subscriptionStatus
              ? `Subscription status: ${team.team.subscriptionStatus}`
              : "No active subscription."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex gap-3">
          {team?.team.stripeCustomerId && stripeReady ? (
            <form action="/api/stripe/portal" method="POST">
              <Button type="submit">Manage billing</Button>
            </form>
          ) : (
            <Button asChild>
              <Link href="/pricing">Upgrade</Link>
            </Button>
          )}
        </CardContent>
      </Card>
      {!stripeReady && (
        <p className="text-sm text-muted-foreground">
          Stripe is not configured — set <code>STRIPE_SECRET_KEY</code>,{" "}
          <code>STRIPE_WEBHOOK_SECRET</code>, and the pricing page&apos;s price
          IDs to enable checkout.
        </p>
      )}
    </div>
  );
}
