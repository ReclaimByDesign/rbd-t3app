import { NextResponse } from "next/server";

import { env } from "~/env";
import { getStripe, isStripeConfigured } from "~/lib/stripe";
import { getUser } from "~/lib/supabase/server";
import { ensureTeamForUser } from "~/server/saas";

/**
 * [module: saas] POST /api/stripe/checkout — subscription checkout for a
 * Stripe Price ID (form field `priceId`, posted by the pricing page).
 */
export async function POST(request: Request) {
  const origin = env.NEXT_PUBLIC_SITE_URL;

  if (!isStripeConfigured()) {
    return NextResponse.redirect(
      `${origin}/pricing?error=stripe-unconfigured`,
      303,
    );
  }

  const user = await getUser();
  if (!user) {
    return NextResponse.redirect(`${origin}/login?next=/pricing`, 303);
  }

  const form = await request.formData();
  const priceId = form.get("priceId");
  if (typeof priceId !== "string" || !priceId.startsWith("price_")) {
    return NextResponse.json({ error: "Invalid priceId" }, { status: 400 });
  }

  const membership = await ensureTeamForUser(user.id, user.email ?? "user");
  const stripe = getStripe();

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: priceId, quantity: 1 }],
    customer: membership.team.stripeCustomerId ?? undefined,
    customer_email: membership.team.stripeCustomerId
      ? undefined
      : (user.email ?? undefined),
    client_reference_id: membership.team.id,
    success_url: `${origin}/dashboard/billing?checkout=success`,
    cancel_url: `${origin}/pricing?checkout=cancelled`,
  });

  return NextResponse.redirect(session.url!, 303);
}
