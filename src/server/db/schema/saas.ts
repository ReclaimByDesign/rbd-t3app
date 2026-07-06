import { index } from "drizzle-orm/pg-core";

import { createTable } from "./_table";

/**
 * [module: saas] Teams + Stripe subscriptions, after nextjs/saas-starter.
 * Delete this file (and its export in ./index.ts) to remove the SaaS module's data layer.
 */
export const teams = createTable("team", (d) => ({
  id: d.uuid().primaryKey().defaultRandom(),
  name: d.varchar({ length: 120 }).notNull(),
  slug: d.varchar({ length: 120 }).notNull().unique(),
  stripeCustomerId: d.text().unique(),
  stripeSubscriptionId: d.text().unique(),
  stripeProductId: d.text(),
  planName: d.varchar({ length: 60 }),
  subscriptionStatus: d.varchar({ length: 30 }),
  createdAt: d
    .timestamp({ withTimezone: true })
    .$defaultFn(() => new Date())
    .notNull(),
  updatedAt: d.timestamp({ withTimezone: true }).$onUpdate(() => new Date()),
}));

export const teamMembers = createTable(
  "team_member",
  (d) => ({
    id: d.integer().primaryKey().generatedByDefaultAsIdentity(),
    teamId: d
      .uuid()
      .notNull()
      .references(() => teams.id, { onDelete: "cascade" }),
    userId: d.uuid().notNull(), // = auth.users.id / profiles.id
    role: d.varchar({ length: 30 }).notNull().default("member"), // owner | member
    joinedAt: d
      .timestamp({ withTimezone: true })
      .$defaultFn(() => new Date())
      .notNull(),
  }),
  (t) => [index("team_member_user_idx").on(t.userId)],
);

export const invitations = createTable("invitation", (d) => ({
  id: d.integer().primaryKey().generatedByDefaultAsIdentity(),
  teamId: d
    .uuid()
    .notNull()
    .references(() => teams.id, { onDelete: "cascade" }),
  email: d.varchar({ length: 255 }).notNull(),
  role: d.varchar({ length: 30 }).notNull().default("member"),
  invitedBy: d.uuid().notNull(),
  status: d.varchar({ length: 20 }).notNull().default("pending"), // pending | accepted | revoked
  invitedAt: d
    .timestamp({ withTimezone: true })
    .$defaultFn(() => new Date())
    .notNull(),
}));

export const activityLogs = createTable(
  "activity_log",
  (d) => ({
    id: d.integer().primaryKey().generatedByDefaultAsIdentity(),
    teamId: d
      .uuid()
      .notNull()
      .references(() => teams.id, { onDelete: "cascade" }),
    userId: d.uuid(),
    action: d.varchar({ length: 80 }).notNull(),
    ipAddress: d.varchar({ length: 45 }),
    createdAt: d
      .timestamp({ withTimezone: true })
      .$defaultFn(() => new Date())
      .notNull(),
  }),
  (t) => [index("activity_log_team_idx").on(t.teamId)],
);
