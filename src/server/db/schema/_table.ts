import { pgTableCreator } from "drizzle-orm/pg-core";

/**
 * Multi-project schema prefix — lets this app share a Postgres database (e.g. one
 * Supabase project) with others without table collisions.
 *
 * @see https://orm.drizzle.team/docs/goodies#multi-project-schema
 */
export const createTable = pgTableCreator((name) => `rbd_t3app_${name}`);
