import { NextResponse } from "next/server";

import { env } from "~/env";
import { getStripe, isStripeConfigured } from "~/lib/stripe";
import { getUser } from "~/lib/supabase/server";
import { getTeamForUser } from "~/server/saas";

/** [module: saas] POST /api/stripe/portal — open the Stripe customer portal. */
export async function POST() {
  const origin = env.NEXT_PUBLIC_SITE_URL;

  if (!isStripeConfigured()) {
    return NextResponse.redirect(`${origin}/dashboard/billing`, 303);
  }
  const user = await getUser();
  if (!user) return NextResponse.redirect(`${origin}/login`, 303);

  const membership = await getTeamForUser(user.id);
  if (!membership?.team.stripeCustomerId) {
    return NextResponse.redirect(`${origin}/pricing`, 303);
  }

  const session = await getStripe().billingPortal.sessions.create({
    customer: membership.team.stripeCustomerId,
    return_url: `${origin}/dashboard/billing`,
  });
  return NextResponse.redirect(session.url, 303);
}
