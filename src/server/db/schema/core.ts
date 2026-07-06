import { index } from "drizzle-orm/pg-core";

import { createTable } from "./_table";

/**
 * [spine] Core tables shared by every module.
 *
 * `profiles` mirrors Supabase `auth.users` (same uuid primary key). Populate it
 * from a Supabase auth trigger or on first sign-in; app tables reference this
 * instead of reaching into the `auth` schema.
 */
export const profiles = createTable("profile", (d) => ({
  id: d.uuid().primaryKey(), // = auth.users.id
  email: d.varchar({ length: 255 }).notNull(),
  fullName: d.varchar({ length: 255 }),
  avatarUrl: d.text(),
  createdAt: d
    .timestamp({ withTimezone: true })
    .$defaultFn(() => new Date())
    .notNull(),
  updatedAt: d.timestamp({ withTimezone: true }).$onUpdate(() => new Date()),
}));

/** The create-t3-app example table — wired to the example tRPC `post` router. */
export const posts = createTable(
  "post",
  (d) => ({
    id: d.integer().primaryKey().generatedByDefaultAsIdentity(),
    name: d.varchar({ length: 256 }),
    createdAt: d
      .timestamp({ withTimezone: true })
      .$defaultFn(() => new Date())
      .notNull(),
    updatedAt: d.timestamp({ withTimezone: true }).$onUpdate(() => new Date()),
  }),
  (t) => [index("name_idx").on(t.name)],
);
