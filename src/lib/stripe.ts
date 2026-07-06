import "server-only";

import Stripe from "stripe";

import { env } from "~/env";

let _stripe: Stripe | null = null;

export function isStripeConfigured() {
  return Boolean(env.STRIPE_SECRET_KEY);
}

/**
 * [module: saas + shop] Lazy server-side Stripe client.
 * Throws with a setup hint when STRIPE_SECRET_KEY is unset — routes that call
 * this are dynamic, so the unconfigured template still builds.
 */
export function getStripe(): Stripe {
  if (!env.STRIPE_SECRET_KEY) {
    throw new Error("Stripe is not configured. Set STRIPE_SECRET_KEY in .env.");
  }
  _stripe ??= new Stripe(env.STRIPE_SECRET_KEY);
  return _stripe;
}
