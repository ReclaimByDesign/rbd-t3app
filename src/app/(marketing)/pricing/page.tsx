import { Check } from "lucide-react";
import Link from "next/link";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";

export const metadata = { title: "Pricing" };

/**
 * [module: saas] Pricing page. Set each tier's `priceId` to a Stripe Price ID;
 * the checkout API route turns it into a subscription checkout session.
 */
const TIERS = [
  {
    name: "Starter",
    price: "$0",
    period: "forever",
    priceId: null, // free tier — no Stripe price
    features: ["1 team", "3 members", "Community support"],
    cta: "Start free",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$20",
    period: "per month",
    priceId: "price_REPLACE_ME_PRO",
    features: [
      "Unlimited teams",
      "Unlimited members",
      "Priority support",
      "Billing portal",
    ],
    cta: "Upgrade to Pro",
    highlighted: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "contact us",
    priceId: null,
    features: ["SSO", "SLA & invoicing", "Dedicated support"],
    cta: "Contact sales",
    highlighted: false,
  },
] as const;

export default function PricingPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <div className="mx-auto mb-12 max-w-2xl text-center">
        <h1 className="text-4xl font-bold tracking-tight">Pricing</h1>
        <p className="mt-3 text-muted-foreground">
          Simple tiers wired to Stripe Checkout. Replace the price IDs and copy
          with your own.
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        {TIERS.map((tier) => (
          <Card
            key={tier.name}
            className={tier.highlighted ? "border-primary shadow-lg" : ""}
          >
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{tier.name}</CardTitle>
                {tier.highlighted && <Badge>Popular</Badge>}
              </div>
              <CardDescription>
                <span className="text-3xl font-bold text-foreground">
                  {tier.price}
                </span>{" "}
                / {tier.period}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="grid gap-2 text-sm">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <Check className="size-4 text-primary" /> {f}
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              {tier.priceId ? (
                <form
                  action="/api/stripe/checkout"
                  method="POST"
                  className="w-full"
                >
                  <input type="hidden" name="priceId" value={tier.priceId} />
                  <Button
                    type="submit"
                    className="w-full"
                    variant={tier.highlighted ? "default" : "outline"}
                  >
                    {tier.cta}
                  </Button>
                </form>
              ) : (
                <Button asChild className="w-full" variant="outline">
                  <Link href="/signup">{tier.cta}</Link>
                </Button>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>
    </section>
  );
}
