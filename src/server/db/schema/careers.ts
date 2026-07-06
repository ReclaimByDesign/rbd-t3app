import { index } from "drizzle-orm/pg-core";

import { createTable } from "./_table";

/**
 * [module: careers] Jobs board, after bordful — but Supabase-native instead of
 * Airtable, since this template runs one data spine.
 * Delete this file (and its export in ./index.ts) to remove the careers module's data layer.
 */
export const jobs = createTable(
  "job",
  (d) => ({
    id: d.uuid().primaryKey().defaultRandom(),
    slug: d.varchar({ length: 160 }).notNull().unique(),
    title: d.varchar({ length: 200 }).notNull(),
    department: d.varchar({ length: 100 }),
    location: d.varchar({ length: 120 }),
    type: d.varchar({ length: 30 }).notNull().default("full-time"), // full-time | part-time | contract | internship
    salaryMinCents: d.integer(),
    salaryMaxCents: d.integer(),
    currency: d.varchar({ length: 3 }).notNull().default("usd"),
    description: d.text().notNull(), // markdown
    applyUrl: d.text(),
    published: d.boolean().notNull().default(false),
    postedAt: d
      .timestamp({ withTimezone: true })
      .$defaultFn(() => new Date())
      .notNull(),
  }),
  (t) => [index("job_published_idx").on(t.published)],
);
