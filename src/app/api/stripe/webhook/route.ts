import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import type Stripe from "stripe";

import { env } from "~/env";
import { getStripe } from "~/lib/stripe";
import { db } from "~/server/db";
import { orders, teams } from "~/server/db/schema";

/** Stripe expandable fields are `string | object` — normalize to the id. */
function stripeId(
  value: string | { id: string } | null | undefined,
): string | null {
  if (!value) return null;
  return typeof value === "string" ? value : value.id;
}

/**
 * [spine] POST /api/stripe/webhook — one webhook endpoint for both billing
 * modules. Sections are tagged; delete a module's case block with the module.
 *
 * Local dev: `stripe listen --forward-to localhost:3000/api/stripe/webhook`
 */
export async function POST(request: Request) {
  if (!env.STRIPE_SECRET_KEY || !env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json(
      { error: "Stripe webhook not configured" },
      { status: 501 },
    );
  }

  const body = await request.text();
  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(
      body,
      signature,
      env.STRIPE_WEBHOOK_SECRET,
    );
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  switch (event.type) {
    // [module: saas] subscription lifecycle → teams table
    case "checkout.session.completed": {
      const session = event.data.object;
      if (session.mode === "subscription" && session.client_reference_id) {
        await db
          .update(teams)
          .set({
            stripeCustomerId: stripeId(session.customer),
            stripeSubscriptionId: stripeId(session.subscription),
            subscriptionStatus: "active",
          })
          .where(eq(teams.id, session.client_reference_id));
      }
      // [module: shop] one-off payment → mark order paid
      if (session.mode === "payment") {
        await db
          .update(orders)
          .set({ status: "paid" })
          .where(eq(orders.stripeCheckoutSessionId, session.id));
      }
      break;
    }
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const sub = event.data.object;
      const status = event.type.endsWith("deleted") ? "canceled" : sub.status;
      const planName = sub.items.data[0]?.price.nickname ?? undefined;
      await db
        .update(teams)
        .set({
          subscriptionStatus: status,
          planName,
          stripeProductId: stripeId(sub.items.data[0]?.price.product),
        })
        .where(eq(teams.stripeSubscriptionId, sub.id));
      break;
    }
    default:
      break;
  }

  return NextResponse.json({ received: true });
}
