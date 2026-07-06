/**
 * [spine] Sample data for the shop + careers modules: `pnpm db:seed`.
 * Idempotent — skips slugs that already exist.
 */
import { config } from "dotenv";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { jobs, products } from "./schema";

config();

const SAMPLE_PRODUCTS = [
  {
    slug: "starter-tee",
    name: "Starter Tee",
    description:
      "Organic cotton tee with the template logo. Deletable, like everything else here.",
    priceCents: 2500,
  },
  {
    slug: "skeleton-mug",
    name: "Skeleton Mug",
    description: "For the fork-and-diverge mornings. Ceramic, 350ml.",
    priceCents: 1800,
  },
  {
    slug: "module-stickers",
    name: "Module Sticker Pack",
    description:
      "Five stickers: landing, saas, docs, shop, careers. Peel off the ones you don't need.",
    priceCents: 900,
  },
] as const;

const SAMPLE_JOBS = [
  {
    slug: "founding-engineer",
    title: "Founding Engineer",
    department: "Engineering",
    location: "Remote (US)",
    type: "full-time",
    salaryMinCents: 14_000_000,
    salaryMaxCents: 18_000_000,
    description:
      "Own the stack end to end: Next.js, tRPC, Drizzle, Supabase.\n\nYou will ship product weekly, delete more code than you write, and keep the skeleton thin.",
    applyUrl: "mailto:jobs@example.com",
    published: true,
  },
  {
    slug: "design-engineer",
    title: "Design Engineer",
    department: "Design",
    location: "Remote",
    type: "contract",
    salaryMinCents: null,
    salaryMaxCents: null,
    description:
      "Bring the marketing surfaces to life with shadcn/ui, MagicUI blocks, and Motion.\n\nPortfolio over resume.",
    applyUrl: "mailto:jobs@example.com",
    published: true,
  },
] as const;

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const client = postgres(url, { max: 1 });
  const db = drizzle(client);

  const p = await db
    .insert(products)
    .values([...SAMPLE_PRODUCTS])
    .onConflictDoNothing({ target: products.slug })
    .returning({ slug: products.slug });
  const j = await db
    .insert(jobs)
    .values([...SAMPLE_JOBS])
    .onConflictDoNothing({ target: jobs.slug })
    .returning({ slug: jobs.slug });

  console.log(
    `Seeded ${p.length} products, ${j.length} jobs (existing rows skipped).`,
  );
  await client.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
