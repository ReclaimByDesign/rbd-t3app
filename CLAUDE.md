# CLAUDE.md

Guidance for Claude Code sessions in this repository.

## What this repo is

`rbd-t3app` is the org's **single base web template** — a T3 app (Next.js 16 +
tRPC + Drizzle + Tailwind v4) that merges every Tier 1 skeleton candidate from
`rbd-templates/docs/07-skeleton-candidates.md` into one repo as deletable
modules: **landing** (launch-ui), **saas** (saas-starter), **docs** (fumadocs),
**shop** (vercel/commerce on Supabase), **careers** (bordful on Supabase).

Projects are scaffolded by **forking this repo and deleting modules**, not by
adding features to a minimal base. When editing, preserve that property:

- Keep module boundaries crisp — a module is its route group + its
  `src/server/db/schema/<module>.ts` file + its `src/server/<module>.ts`
  queries + its nav entry. No cross-module imports except through the spine.
- Tag new files/sections with `[module: <name>]` or `[spine]` comments.
- Anything unconfigured must degrade gracefully (build + render without
  DATABASE, Supabase, or Stripe set). Don't break `pnpm build` on a fresh
  clone with only `.env.example` values.

## Stack canon

Follows `~/RustGarden`-org standards (`05-stack-standards.md`): Supabase for
auth/data (NOT NextAuth), Tailwind **v4**, pnpm, shadcn/ui vendored source,
Stripe via the lazy `getStripe()` helper, typed env in `src/env.js` (never read
`process.env` raw in app code).

## Gotchas

- `verbatimModuleSyntax` is on: use `import type { X }`, never
  `import { type X }` — the latter keeps a runtime import and can drag server
  code (postgres driver) into client bundles under Turbopack.
- `next lint` is gone in Next 16 — `pnpm lint` runs the ESLint CLI with the
  flat config in `eslint.config.js`.
- The fumadocs `.source/` folder is generated (`pnpm postinstall`), gitignored,
  and imported as `../../.source/server` from `src/lib/source.ts`.
- shadcn CLI: run **without** a pseudo-TTY wrapper; init needs
  `-y -b radix -p nova`.
- Tables are prefixed `rbd_t3app_` via `schema/_table.ts`.

## Acceptance

`./scripts/smoke.sh` — production build + Playwright smoke (`e2e/smoke.spec.ts`,
one test per module, all runnable with zero env configured). Run it before
declaring work done.
