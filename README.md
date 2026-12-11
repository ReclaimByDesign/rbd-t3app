# rbd-t3app

The RbD **modular application template**: a single T3 application carrying every Tier 1
capability from the skeleton evaluation
(`rbd-templates/docs/07-skeleton-candidates.md`) as a **deletable module**.
For a specialist application that needs this base, keep the modules the project
needs and remove the rest. New client websites use the shared factory below.

## New client website entry

New client websites use the existing shared factory, not a new standalone
scaffold. Read current `ReclaimByDesign/rbd-packages` default-branch source and
`packages/project-builder/README.md` plus CLI help; verify the actual checkout
or installed launcher's source. Run from that checkout:

```sh
node packages/project-builder/src/new-website.mjs create --request EXISTING_WORK_UUID --channel production --owner RESPONSIBLE_OWNER --template ABS_TEMPLATE_JSON --delivery ABS_DELIVERY_JSON --wait-consumer true
```

Use production for ordinary new work. Preserve the actual channel of an existing Work or saved case; use testing only for a concrete current exception, never as a new default. Production setup does not imply client contact or domain cutover.

Resolve or reuse the exact website Work first. If none exists, use the existing canonical Work intake once under current task authority, then pass the returned ID. Do not create a second intake service or duplicate Work. Preserve its client/account binding, responsible owner and nonsecret profiles.
Preserve known contacts, client stage, branding and existing work. Reconcile
the same saved case after partial outcomes; a wait timeout is not readiness.
Creation does not imply authority to contact or invite clients, bill them,
subscribe them, or cut over production domains. Existing-site repairs retain
their current source/account; specialist apps may use appropriate shared
modules and application scaffolds. Follow current Magic and task authority.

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
