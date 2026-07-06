/**
 * [spine] Enable row-level security on every app table: `pnpm db:lock`.
 *
 * Why: Drizzle creates tables in the `public` schema, and Supabase's PostgREST
 * exposes `public` tables to anyone holding the anon key. This app reads its
 * tables via Drizzle over DATABASE_URL (the table owner, which bypasses
 * non-forced RLS), never via PostgREST — so deny-by-default RLS with no
 * policies locks the REST surface without affecting the app.
 *
 * Idempotent. Run it after every `pnpm db:push`/`db:migrate` that adds tables,
 * and before the first production deploy on Supabase.
 */
import { config } from "dotenv";
import postgres from "postgres";

config();

const TABLE_PREFIX = "rbd_t3app_"; // keep in sync with schema/_table.ts

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const sql = postgres(url, { max: 1, prepare: false });

  const tables = await sql<{ tablename: string }[]>`
    select tablename from pg_tables
    where schemaname = 'public' and tablename like ${TABLE_PREFIX + "%"}
  `;

  for (const { tablename } of tables) {
    await sql`alter table ${sql("public")}.${sql(tablename)} enable row level security`;
    console.log(`RLS enabled: public.${tablename}`);
  }
  console.log(
    tables.length === 0
      ? `No ${TABLE_PREFIX}* tables found — run pnpm db:push first.`
      : `Locked ${tables.length} tables (owner connections unaffected).`,
  );
  await sql.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
