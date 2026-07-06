"use server";

import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { env } from "~/env";
import { getStripe, isStripeConfigured } from "~/lib/stripe";
import { getUser } from "~/lib/supabase/server";
import { db } from "~/server/db";
import { cartItems, orderItems, orders } from "~/server/db/schema";
import { getCartWithItems, getOrCreateCartId } from "~/server/shop";

/** [module: shop] Cart + checkout Server Actions. */

export async function addToCart(productId: string) {
  const user = await getUser().catch(() => null);
  const cartId = await getOrCreateCartId(user?.id);

  const existing = await db
    .select()
    .from(cartItems)
    .where(
      and(eq(cartItems.cartId, cartId), eq(cartItems.productId, productId)),
    )
    .limit(1);

  if (existing[0]) {
    await db
      .update(cartItems)
      .set({ quantity: sql`${cartItems.quantity} + 1` })
      .where(eq(cartItems.id, existing[0].id));
  } else {
    await db.insert(cartItems).values({ cartId, productId, quantity: 1 });
  }
  revalidatePath("/cart");
  redirect("/cart");
}

export async function removeFromCart(itemId: number) {
  await db.delete(cartItems).where(eq(cartItems.id, itemId));
  revalidatePath("/cart");
}

/**
 * Creates a pending order + a one-off Stripe Checkout session from the cart.
 * The webhook (`checkout.session.completed`, mode "payment") marks it paid.
 */
export async function checkoutCart() {
  if (!isStripeConfigured()) {
    redirect("/cart?error=stripe-unconfigured");
  }

  const { cartId, items, totalCents } = await getCartWithItems();
  if (!cartId || items.length === 0) redirect("/cart");

  const user = await getUser().catch(() => null);

  const [order] = await db
    .insert(orders)
    .values({
      userId: user?.id ?? null,
      email: user?.email ?? null,
      totalCents,
      status: "pending",
    })
    .returning();
  if (!order) throw new Error("Failed to create order");

  await db.insert(orderItems).values(
    items.map((i) => ({
      orderId: order.id,
      productId: i.product.id,
      quantity: i.quantity,
      unitPriceCents: i.product.priceCents,
    })),
  );

  const origin = env.NEXT_PUBLIC_SITE_URL;
  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    line_items: items.map((i) => ({
      quantity: i.quantity,
      price_data: {
        currency: i.product.currency,
        unit_amount: i.product.priceCents,
        product_data: {
          name: i.product.name,
          ...(i.product.imageUrl ? { images: [i.product.imageUrl] } : {}),
        },
      },
    })),
    customer_email: user?.email ?? undefined,
    success_url: `${origin}/shop?checkout=success`,
    cancel_url: `${origin}/cart?checkout=cancelled`,
  });

  await db
    .update(orders)
    .set({ stripeCheckoutSessionId: session.id })
    .where(eq(orders.id, order.id));

  // Clear the cart optimistically; the order carries the line items.
  await db.delete(cartItems).where(eq(cartItems.cartId, cartId));

  redirect(session.url!);
}
