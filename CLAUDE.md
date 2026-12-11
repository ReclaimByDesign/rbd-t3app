# CLAUDE.md

Guidance for Claude Code sessions in this repository.

## What this repo is

`rbd-t3app` is the org's **modular application template** — a T3 app (Next.js 16 +
tRPC + Drizzle + Tailwind v4) that merges every Tier 1 skeleton candidate from
`rbd-templates/docs/07-skeleton-candidates.md` into one repo as deletable
modules: **landing** (launch-ui), **saas** (saas-starter), **docs** (fumadocs),
**shop** (vercel/commerce on Supabase), **careers** (bordful on Supabase).

Specialist applications that require this base are scaffolded by **forking this
repo and deleting modules**, not by adding features to a minimal base. New client
websites use the shared factory below. When editing this scaffold, preserve its
module boundaries:

- Keep module boundaries crisp — a module is its route group + its
  `src/server/db/schema/<module>.ts` file + its `src/server/<module>.ts`
  queries + its nav entry. No cross-module imports except through the spine.
- Tag new files/sections with `[module: <name>]` or `[spine]` comments.
- Anything unconfigured must degrade gracefully (build + render without
  DATABASE, Supabase, or Stripe set). Don't break `pnpm build` on a fresh
  clone with only `.env.example` values.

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
