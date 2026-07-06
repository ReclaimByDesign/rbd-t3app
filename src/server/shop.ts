import "server-only";

import { and, eq } from "drizzle-orm";
import { cookies } from "next/headers";

import { db } from "~/server/db";
import { cartItems, carts, products } from "~/server/db/schema";

const CART_COOKIE = "cart_id";

/** [module: shop] Catalog + cookie-scoped cart queries. */
export async function listProducts() {
  return db.select().from(products).where(eq(products.active, true));
}

export async function getProductBySlug(slug: string) {
  const rows = await db
    .select()
    .from(products)
    .where(and(eq(products.slug, slug), eq(products.active, true)))
    .limit(1);
  return rows[0] ?? null;
}

export async function getCartId() {
  const store = await cookies();
  return store.get(CART_COOKIE)?.value ?? null;
}

/** Creates the cart row + cookie on first use. Call from Server Actions only
 * (cookie writes aren't allowed during rendering). */
export async function getOrCreateCartId(userId?: string | null) {
  const existing = await getCartId();
  if (existing) return existing;

  const [cart] = await db
    .insert(carts)
    .values({ userId: userId ?? null })
    .returning();
  if (!cart) throw new Error("Failed to create cart");

  const store = await cookies();
  store.set(CART_COOKIE, cart.id, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30,
  });
  return cart.id;
}

export async function getCartWithItems() {
  const cartId = await getCartId();
  if (!cartId) return { cartId: null, items: [], totalCents: 0 };

  const items = await db
    .select({
      id: cartItems.id,
      quantity: cartItems.quantity,
      product: products,
    })
    .from(cartItems)
    .innerJoin(products, eq(cartItems.productId, products.id))
    .where(eq(cartItems.cartId, cartId));

  const totalCents = items.reduce(
    (sum, i) => sum + i.product.priceCents * i.quantity,
    0,
  );
  return { cartId, items, totalCents };
}

export function formatPrice(cents: number, currency = "usd") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(cents / 100);
}
