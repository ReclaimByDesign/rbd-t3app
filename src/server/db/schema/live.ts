import { index } from "drizzle-orm/pg-core";

import { createTable } from "./_table";

/**
 * [module: live] Prayer/live-chat comments, after livestream.ukiahumc.org —
 * but Supabase-native from day one (that site's Airtable → Supabase cutover
 * is exactly the migration this template skips).
 * Delete this file (and its export in ./index.ts) to remove the live module's data layer.
 */
export const liveComments = createTable(
  "live_comment",
  (d) => ({
    id: d.integer().primaryKey().generatedByDefaultAsIdentity(),
    firstName: d.varchar({ length: 100 }).notNull(),
    lastName: d.varchar({ length: 100 }).notNull(),
    message: d.text().notNull(),
    createdAt: d
      .timestamp({ withTimezone: true })
      .$defaultFn(() => new Date())
      .notNull(),
  }),
  (t) => [index("live_comment_created_idx").on(t.createdAt)],
);
