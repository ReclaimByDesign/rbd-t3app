import "server-only";

import { eq } from "drizzle-orm";

import { db } from "~/server/db";
import { teamMembers, teams } from "~/server/db/schema";

/**
 * [module: saas] Team queries, after the saas-starter data model.
 * Every user belongs to at least one team; billing hangs off the team.
 */
export async function getTeamForUser(userId: string) {
  const rows = await db
    .select({ team: teams, role: teamMembers.role })
    .from(teamMembers)
    .innerJoin(teams, eq(teamMembers.teamId, teams.id))
    .where(eq(teamMembers.userId, userId))
    .limit(1);
  return rows[0] ?? null;
}

/** First-visit bootstrap: create a personal team for a user without one. */
export async function ensureTeamForUser(userId: string, email: string) {
  const existing = await getTeamForUser(userId);
  if (existing) return existing;

  const slug = `team-${userId.slice(0, 8)}`;
  const [team] = await db
    .insert(teams)
    .values({ name: `${email.split("@")[0]}'s team`, slug })
    .onConflictDoNothing({ target: teams.slug })
    .returning();
  const resolved =
    team ?? (await db.select().from(teams).where(eq(teams.slug, slug)))[0];
  if (!resolved) throw new Error("Failed to create team");

  await db
    .insert(teamMembers)
    .values({ teamId: resolved.id, userId, role: "owner" });
  return { team: resolved, role: "owner" as const };
}

export async function getTeamMembers(teamId: string) {
  return db
    .select()
    .from(teamMembers)
    .where(eq(teamMembers.teamId, teamId))
    .orderBy(teamMembers.joinedAt);
}
