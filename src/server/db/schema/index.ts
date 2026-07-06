/**
 * One schema file per module — delete a module by removing its file and its
 * export line here, then `pnpm db:generate` to emit the drop migration.
 */
export * from "./core"; // [spine] profiles + t3 example posts
export * from "./saas"; // [module: saas] teams, members, invitations, activity
export * from "./shop"; // [module: shop] products, carts, orders
export * from "./careers"; // [module: careers] jobs
export * from "./live"; // [module: live] livestream comments
