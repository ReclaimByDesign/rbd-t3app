# rbd-t3app

The RbD **base web template**: a single T3 application carrying every Tier 1
capability from the skeleton evaluation
(`rbd-templates/docs/07-skeleton-candidates.md`) as a **deletable module**.
Fork it, keep what the project needs, delete the rest — configuring down beats
building up.

## Stack (per `05-stack-standards.md`)

Next.js 16.2 (App Router) · React 19 · TypeScript strict · Tailwind v4 ·
tRPC 11 · Drizzle + Postgres · Supabase (auth + data spine) · shadcn/ui ·
Stripe · Resend · Playwright · pnpm

## Modules

| Module      | Routes                                          | Origin pattern                                  | Data                |
| ----------- | ----------------------------------------------- | ----------------------------------------------- | ------------------- |
| **landing** | `/`                                             | launch-ui                                       | —                   |
| **saas**    | `/dashboard`, `/pricing`, `/api/stripe/*`       | nextjs/saas-starter                             | `schema/saas.ts`    |
| **docs**    | `/docs`, `/api/search`                          | fumadocs                                        | `content/docs/`     |
| **shop**    | `/shop`, `/cart`                                | vercel/commerce, rebuilt on Supabase            | `schema/shop.ts`    |
| **careers** | `/careers`                                      | bordful, rebuilt on Supabase                    | `schema/careers.ts` |
| **live**    | `/live`                                         | livestream.ukiahumc.org, fixed per its issue #2 | `schema/live.ts`    |
| **spine**   | auth pages, `/auth/*`, middleware, tRPC example | create-t3-app                                   | `schema/core.ts`    |

Everything degrades gracefully when unconfigured: the app builds and runs with
no database, no Supabase, and no Stripe — each feature activates when its env
vars are set.

## Quick start

```bash
pnpm install
cp .env.example .env      # fill in what you need
./start-database.sh       # local Postgres via Docker
pnpm db:push && pnpm db:seed
pnpm dev
```

Acceptance gate: `./scripts/smoke.sh` (production build + Playwright smoke).

Deploying to Vercel + Supabase: follow
[`/docs/deploying`](content/docs/deploying.mdx) — including `pnpm db:lock`,
which enables deny-by-default RLS so Supabase's REST API can't read the
Drizzle-owned tables (the app itself is unaffected).

## Deleting a module

Full walkthrough in [`/docs/deleting-modules`](content/docs/deleting-modules.mdx)
— summary:

- **landing** — replace `src/app/(marketing)/page.tsx` with your root page.
- **saas** — delete `src/app/(saas)/`, `(marketing)/pricing/`,
  `api/stripe/checkout|portal/`, `src/server/saas.ts`,
  `schema/saas.ts` (+ index line); trim the webhook's saas block, the
  `/pricing` nav entry, and `PROTECTED_PREFIXES`.
- **docs** — delete `src/app/docs/`, `api/search/`, `content/`,
  `source.config.ts`, `src/lib/source.ts`; unwrap `withMDX` in
  `next.config.js`; drop the `postinstall` script and the three fumadocs
  lines in `globals.css`; `pnpm remove fumadocs-core fumadocs-ui fumadocs-mdx`.
- **shop** — delete `src/app/(shop)/`, `src/server/shop.ts`,
  `schema/shop.ts` (+ index line); trim the webhook's shop block and the
  `/shop` nav entry.
- **careers** — delete `src/app/(marketing)/careers/`, `src/server/careers.ts`,
  `schema/careers.ts` (+ index line); trim the `/careers` nav entry.
- **live** — delete `src/app/(marketing)/live/`, `src/components/live/`,
  `src/server/live.ts`, `schema/live.ts` (+ index line); trim the `/live` nav
  entry and the `[module: live]` env vars; `pnpm remove date-fns date-fns-tz`.

After any schema deletion: `pnpm db:generate`.

Grep for the module tags — every file and code section carries one:
`[module: saas]`, `[module: shop]`, `[module: docs]`, `[module: careers]`,
`[module: landing]`, `[spine]`.

## Scripts

| Command                                                                 | What                          |
| ----------------------------------------------------------------------- | ----------------------------- |
| `pnpm dev` / `pnpm build` / `pnpm preview`                              | develop / build / build+serve |
| `pnpm db:push` / `db:generate` / `db:migrate` / `db:studio` / `db:seed` | Drizzle                       |
| `pnpm db:lock`                                                          | enable RLS on all app tables  |
| `pnpm lint` / `typecheck` / `format`                                    | quality                       |
| `pnpm smoke` / `./scripts/smoke.sh`                                     | Playwright acceptance         |

## Debugging & MCP (non-production, on by default)

- **`/debug`** — module-configuration + DB-connectivity dashboard; 404s in
  production unless `DEBUG_PAGE=1` (use on Vercel previews).
- **React Query devtools** (dev) — every tRPC query, in `src/trpc/react.tsx`.
- **`createDebugger("ns")`** from `~/lib/debug` — namespaced logger, no-op in
  production; scope with `NEXT_PUBLIC_DEBUG=ns1,ns2`.
- **`.mcp.json`** — Claude Code sessions get `next-devtools` and `playwright`
  MCP servers out of the box. Full guide: `/docs/debugging`.

## Notes for template consumers

- Stripe price IDs in `src/app/(marketing)/pricing/page.tsx` are placeholders
  (`price_REPLACE_ME_*`).
- Tables are prefixed `rbd_t3app_` (see `schema/_table.ts`) — rename the
  prefix for your app before the first migration.
- Auth is **Supabase Auth**, not NextAuth, per the house standard. The
  `profiles` table mirrors `auth.users`.
