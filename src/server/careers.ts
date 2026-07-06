import "server-only";

import { and, desc, eq } from "drizzle-orm";

import { db } from "~/server/db";
import { jobs } from "~/server/db/schema";

/** [module: careers] Published-jobs queries. */
export async function listJobs() {
  return db
    .select()
    .from(jobs)
    .where(eq(jobs.published, true))
    .orderBy(desc(jobs.postedAt));
}

export async function getJobBySlug(slug: string) {
  const rows = await db
    .select()
    .from(jobs)
    .where(and(eq(jobs.slug, slug), eq(jobs.published, true)))
    .limit(1);
  return rows[0] ?? null;
}

export function formatSalary(job: {
  salaryMinCents: number | null;
  salaryMaxCents: number | null;
  currency: string;
}) {
  const fmt = (cents: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: job.currency.toUpperCase(),
      maximumFractionDigits: 0,
    }).format(cents / 100);
  if (job.salaryMinCents && job.salaryMaxCents)
    return `${fmt(job.salaryMinCents)} – ${fmt(job.salaryMaxCents)}`;
  if (job.salaryMinCents) return `From ${fmt(job.salaryMinCents)}`;
  return null;
}
