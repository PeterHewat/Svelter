# AGENTS.md

Instructions for coding agents, whatever the harness. `CLAUDE.md` is a symlink to this file. `bunx convex ai-files install` rewrites the marked Convex section at the end; do not quote its marker strings elsewhere.

Svelter is a Bun monorepo template: a SvelteKit SPA product app (`apps/web`), a prerendered SvelteKit marketing site (`apps/marketing`), and a Convex + Better Auth backend. Start from [docs/architecture.md](docs/architecture.md) and [docs/monorepo-structure.md](docs/monorepo-structure.md); acceptance criteria live in [docs/spec/](docs/spec/). Area-specific rules (app modes and SvelteKit 3, Tailwind v4, i18n, E2E, dependency source, shell use) are in [docs/agent-development.md](docs/agent-development.md) — read the relevant section before working in that area.

## Git

- Work on a short kebab-case feature branch (no `claude/`, `codex/` or other agent prefixes); never commit or push on `main`. Work lands through a squash-merged PR.
- Fetch `origin` first and compare against `origin/main`, not local `main`. Don't build on a branch whose PR is already merged; start again from refreshed `main`.
- Commit, push or open PRs only when asked. Never reset, stash, rebase or force-push the user's work without explicit authorization; preserve unrelated edits.

## Change policy

- **Template:** adopters fork once and don't pull later changes, so change schemas, APIs and persisted shapes in place — no backward-compat shims, deprecated aliases or dual code paths unless asked. Keep features generic: anything product-specific belongs in a fork.
- Reference docs describe implemented behavior. Update docs in the same change as the behavior.
- Keep app-specific code local until a second consumer needs it; extend existing shared components instead of redrawing them.
- JSDoc (`@param`, `@returns`, `@example`) on exported functions and components. No secrets in code or logs.

## Project conventions

- **Bun only** (no npm/pnpm/Yarn lockfiles). Shared external versions use the root `catalog`; keep [docs/dependency-overrides.md](docs/dependency-overrides.md) in sync with root `overrides` and audit ignores.
- **Env (three layers):** `loadWebEnv` (`apps/web/src/lib/web-env.ts`) in the web app, `requireEnv` (`convex/lib/env.ts`) for Convex dashboard vars — never raw `process.env` in app code. Convex must not import `@repo/utils`. Prefer `@repo/utils/*` subpaths over the root barrel. See [docs/monorepo-structure.md](docs/monorepo-structure.md).
- **UI:** Tailwind v4 with semantic tokens; merge classes with `cn()` from `@repo/utils` (not raw `clsx` / `twMerge`). Server state via `convex-svelte` (`useQuery`, `useConvexClient().mutation`), not `$effect` + `fetch`.
- **Convex usage:** a Convex plan's included quota (database I/O, storage, function calls) is shared by every project on the same team, and counts what scripts read and write as well as what the app does. A `convex import`, a seed, a backfill, a migration or clearing a table can use hundreds of MB of database I/O. Before running one against a deployment, estimate its I/O, say it, and run it once; never repeat it to measure its cost. Scripts that reload data send only what changed, and functions a script calls in a loop never scan a whole table. Keep large static data on the CDN, not in Convex, unless the server needs it. Usage: Convex dashboard → Team settings → Usage (it lags by hours).

## Verify gate

Before finishing, run what applies:

| Change                                   | Command                                                            |
| ---------------------------------------- | ------------------------------------------------------------------ |
| Docs / Markdown only                     | `bun scripts/assert-docs-links.ts`                                 |
| Any `.ts` / `.js` / `.svelte`            | `bun run check`                                                    |
| `apps/marketing/src/content/**`          | also `bun run --filter @repo/marketing build`                      |
| Feature complete or broad config changes | `bun run verify` (codegen, lint, types, tests, builds, JS budgets) |

`bun run check` formats with `bun fmt` (which also sorts imports) before linting, so don't hand-format or reorder imports (`bun lint --no-script --fix <paths>` applies safe lint fixes; formatting lives in `bunfig.toml` `[fmt]`, lint rules in `.oxlintrc.json`). Markdown links resolve relative to the containing file and broken links fail the check; use inline code for paths that don't exist yet or are gitignored. Browser E2E is a separate gate. Report which checks you ran.

## Generated artifacts

`convex/_generated/` comes from `bun run codegen` (needs a linked Convex deployment). Vendored `.agents/skills/convex*`, `cloudflare`, `wrangler` and `skills-lock.json` come from `bun run setup`. `.claude` is a committed symlink to `.agents`.

<!-- BEGIN:convex-agent-rules -->

## This is NOT the Convex you know

<!-- prettier-ignore -->
This version of Convex may differ from your training data: APIs, conventions and
recommended components may all have changed. Before writing any Convex code,
read `node_modules/convex/docs/what-to-use-when.md` first, then the relevant
guide in `node_modules/convex/docs/`. They match the installed version.

<!-- prettier-ignore -->
If your user has no Convex account, `npx convex dev` runs a backend on this
machine only. To put the app online without an account, follow
`node_modules/convex/docs/auth.md`.

`npx convex dev` adds this block back if it's removed, so commit it with your
work.

<!-- To turn this off, run npx convex ai-files disable. -->
<!-- END:convex-agent-rules -->
