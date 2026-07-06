import { index } from "drizzle-orm/pg-core";

import { createTable } from "./_table";

/**
 * [module: shop] Supabase-native commerce layer — the "replace Shopify with
 * Supabase" build from the skeleton evaluation (07 §3): catalog, cart sessions,
 * and orders live here; payment goes through Stripe Checkout.
 * Delete this file (and its export in ./index.ts) to remove the shop module's data layer.
 */
export const products = createTable(
  "product",
  (d) => ({
    id: d.uuid().primaryKey().defaultRandom(),
    slug: d.varchar({ length: 160 }).notNull().unique(),
    name: d.varchar({ length: 200 }).notNull(),
    description: d.text(),
    priceCents: d.integer().notNull(),
    currency: d.varchar({ length: 3 }).notNull().default("usd"),
    imageUrl: d.text(),
    active: d.boolean().notNull().default(true),
    createdAt: d
      .timestamp({ withTimezone: true })
      .$defaultFn(() => new Date())
      .notNull(),
    updatedAt: d.timestamp({ withTimezone: true }).$onUpdate(() => new Date()),
  }),
  (t) => [index("product_active_idx").on(t.active)],
);

export const carts = createTable("cart", (d) => ({
  id: d.uuid().primaryKey().defaultRandom(),
  userId: d.uuid(), // null = guest cart (tracked by cookie)
  createdAt: d
    .timestamp({ withTimezone: true })
    .$defaultFn(() => new Date())
    .notNull(),
  updatedAt: d.timestamp({ withTimezone: true }).$onUpdate(() => new Date()),
}));

export const cartItems = createTable(
  "cart_item",
  (d) => ({
    id: d.integer().primaryKey().generatedByDefaultAsIdentity(),
    cartId: d
      .uuid()
      .notNull()
      .references(() => carts.id, { onDelete: "cascade" }),
    productId: d
      .uuid()
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    quantity: d.integer().notNull().default(1),
  }),
  (t) => [index("cart_item_cart_idx").on(t.cartId)],
);

export const orders = createTable(
  "order",
  (d) => ({
    id: d.uuid().primaryKey().defaultRandom(),
    userId: d.uuid(),
    email: d.varchar({ length: 255 }),
    totalCents: d.integer().notNull(),
    currency: d.varchar({ length: 3 }).notNull().default("usd"),
    status: d.varchar({ length: 20 }).notNull().default("pending"), // pending | paid | fulfilled | cancelled
    stripeCheckoutSessionId: d.text().unique(),
    createdAt: d
      .timestamp({ withTimezone: true })
      .$defaultFn(() => new Date())
      .notNull(),
  }),
  (t) => [index("order_user_idx").on(t.userId)],
);

export const orderItems = createTable("order_item", (d) => ({
  id: d.integer().primaryKey().generatedByDefaultAsIdentity(),
  orderId: d
    .uuid()
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  productId: d
    .uuid()
    .notNull()
    .references(() => products.id),
  quantity: d.integer().notNull().default(1),
  unitPriceCents: d.integer().notNull(),
}));
