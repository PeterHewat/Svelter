# AGENTS.md

> **Claude Code:** [CLAUDE.md](./CLAUDE.md) is a symlink to this file. `bunx convex ai-files install` updates the marked Convex section below in both paths — do not quote those marker strings elsewhere in this file.

## Agent behavior

- Execute with tools; stay concise (1–3 sentences unless the user wants detail)
- Gather context from the codebase before asking questions; product criteria: [docs/spec/](docs/spec/)
- Prefer editing existing files; JSDoc (`@param`, `@returns`, `@example`) on exported functions and components
- No secrets in code or logs; no `git add` / `commit` / `push` / `reset` unless the user asks
- Reference code as `path:line`; run the [verify gate](#verify-gate) before finishing

## Project conventions

- Merge Tailwind with `cn()` from `@repo/utils` — not raw `clsx` / `twMerge`
- **Tailwind v4** — see [Tailwind v4](#tailwind-v4) (semantic tokens, canonical class names; no v3 utilities)
- **Env (three layers):** `loadWebEnv` in `apps/web/src/lib/web-env.ts`; `requireEnv` in `convex/lib/env.ts` for Convex dashboard vars — never `process.env` in app code; do not import `@repo/utils` from Convex. See [docs/monorepo-structure.md](docs/monorepo-structure.md).
- Prefer `@repo/utils/*` subpaths (`/env`, `/theme`, `/i18n`, …) over the root barrel
- Server state: `convex-svelte` `useQuery` / `useConvexClient().mutation` — not `useEffect` + `fetch`
- Shared external versions live in the root `package.json` `catalog` (`catalog:` in workspaces); keep [docs/dependency-overrides.md](docs/dependency-overrides.md) in sync with root `overrides` and audit ignores
- **Convex usage:** a Convex plan's included quota (database I/O, storage, function calls) is shared by every project on the same team, and counts what scripts read and write as well as what the app does. A `convex import`, a seed, a backfill, a migration or clearing a table can use hundreds of MB of database I/O. Before running one against a deployment, estimate its I/O, say it, and run it once; never repeat it to measure its cost. Scripts that reload data send only what changed, and functions a script calls in a loop never scan a whole table. Keep large static data on the CDN, not in Convex, unless the server needs it. Usage: Convex dashboard → Team settings → Usage (it lags by hours).

## Tailwind v4

This repo uses **Tailwind CSS v4** (`@import "tailwindcss"` + `@theme` in each app's `app.css`). Do not use v3 class names.

- **Semantic tokens** from `@theme`: `bg-background`, `text-foreground`, `border-border`, `bg-muted`, `text-muted-foreground`, `bg-card`, `bg-primary`, `ring-ring`, etc. — not raw colors or arbitrary hex.
- **Gradients:** `bg-linear-to-*` (e.g. `bg-linear-to-br`), not `bg-gradient-to-*`.
- **Aspect ratio:** `aspect-16/10`, not `aspect-[16/10]`; prefer `@theme` tokens like `aspect-video` when they fit.
- **Shrink/grow:** `shrink-0` / `grow`, not `flex-shrink-0` / `flex-grow`.
- **Before adding classes:** grep existing components (`packages/utils/src/chrome.ts`, `packages/ui-svelte/`) and match their patterns.
- **After editing `.svelte` / `.css`:** if IntelliSense warns "can be written as …", use the suggested canonical form before finishing.

## Dependency source (opensrc)

When SvelteKit, Svelte 5 runes, or library internals are unclear from types or docs, search the package source via the root devDependency:

```bash
rg "pattern" $(bunx opensrc path svelte)
rg "pattern" $(bunx opensrc path @sveltejs/kit)
```

Common targets: `svelte`, `@sveltejs/kit`, `@sveltejs/adapter-static`, `convex-svelte`. First use fetches and caches under `~/.opensrc/`; version resolves from `node_modules`.

## Two SvelteKit apps — do not conflate modes

| App       | Path             | `ssr`            | `prerender` | Runtime server                            |
| --------- | ---------------- | ---------------- | ----------- | ----------------------------------------- |
| Product   | `apps/web`       | `false`          | —           | SPA shell on CDN                          |
| Marketing | `apps/marketing` | `true` (default) | `true`      | **None** (`adapter-static`, `csr: false`) |

Marketing builds full HTML at CI time. Product runs Convex + Clerk in the browser only.

Both apps use **SvelteKit 3**: there is no `svelte.config.js`; each app's options live in `kit.config.ts`, passed to `sveltekit(kitConfig)` in `vite.config.ts` (and `vitest.config.ts`). App code imports from `#lib/…` with the file extension (`#lib/foo.ts`, `#lib/bar.svelte`), declared in the app's `package.json` `imports`; `$lib` no longer exists. Param matchers live in `src/params.ts` (`defineParams`), hook types come from `@sveltejs/kit/hooks`, and `page.url` is read-only.

## Generated artifacts (gitignored)

| Path                                                                                                                              | Restore                                    |
| --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| `convex/_generated/`                                                                                                              | `bun run codegen` (requires linked Convex) |
| `.agents/skills/convex*/`, `.agents/skills/clerk-*`, `.agents/skills/cloudflare/`, `.agents/skills/wrangler/`, `skills-lock.json` | `bun run setup`                            |

Committed symlinks: `.claude` → `.agents`, `CLAUDE.md` → `AGENTS.md`. Setup installs Convex skills via `convex ai-files`, Clerk skills (`clerk-react-patterns`, `clerk-testing`, `clerk-backend-api`), and Cloudflare skills (`cloudflare`, `wrangler`) via `bunx skills add` — all under `.agents/skills/`.

## Verify gate

Before ending a turn, run what applies to your edits.

On touched `.ts` / `.js` / `.svelte` paths: `bunx organize-imports-cli <paths>`. Don't format by hand. `bun run check` formats the tree with `bun fmt` before it lints, the pre-commit hook in `.githooks/` formats and lints staged files, and CI fails on anything unformatted. `bunx oxlint --fix <paths>` applies the safe lint fixes. Formatting lives in `bunfig.toml` `[fmt]`, lint rules in `.oxlintrc.json`; there is no ESLint or Prettier package.

| Change                           | Command                                              |
| -------------------------------- | ---------------------------------------------------- |
| `apps/marketing/src/content/**`  | above + `bun run --filter @repo/marketing build`     |
| Docs / Markdown only (elsewhere) | `bun scripts/assert-docs-links.ts`                   |
| `scripts/**` only                | above + `bun run lint`                               |
| Any `.ts` / `.js` / `.svelte`    | above + `bun run check`                              |
| Task complete or broad changes   | `bun run verify` (all tests, app builds, JS budgets) |

## Error handling

- If a tool fails, analyze the error and retry with correction if possible
- Do not blame the user or environment; adapt and find alternatives
- If truly blocked, state what failed and one concrete next step — factually, without rhetorical questions

### Shell and CLI (agent)

The agent shell is not an interactive terminal. Commands that exit immediately when a human runs them may still hang here (cold `bunx`/`npx`, missing TTY, auth/browser prompts, sandbox network, dev servers that never exit). **Never leave background shells running** — treat a silent or backgrounded run as failure unless output already arrived.

| Situation                                                                                       | Budget                                                   | Behavior                                                                              |
| ----------------------------------------------------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Instant probe (`--help`, `--version`, `which`, read-only `--json`)                              | **≤5s**                                                  | One attempt per command string per task; no retry loops                               |
| Repo command with known runtime (`bun run lint`, `bun test <file>`, `bun fmt` on touched paths) | Tool default                                             | Run once; on hang, stop — do not background and poll                                  |
| Slow but bounded (`bun run check`, `bun run verify`, builds)                                    | Set `block_until_ms` with buffer; still no infinite poll | If it exceeds budget with no output, stop and report                                  |
| Interactive or auth (`login`, `deploy`, OAuth, prompts, pagers)                                 | —                                                        | **Do not run** — ask the user to run and paste output                                 |
| Long-running servers (`dev`, `watch`, `convex dev`)                                             | —                                                        | **Do not run** unless the user asked; use existing terminals or ask the user          |
| Missing credentials / blocked sandbox                                                           | —                                                        | Ask the user to run locally; do not install extra packages or probe undocumented APIs |

**Before probing any CLI:** check `docs/`, `scripts/`, repo wrappers (`bun run setup`, `scripts/lib/*`), and package source (`opensrc`) — exploration is not a reason to spawn shells.

**On any hang, timeout, or empty background output:** stop immediately, tell the user which command failed, ask them to run it locally and paste output, then continue from docs/code fallbacks.

<!-- BEGIN:convex-agent-rules -->

## This is NOT the Convex you know

<!-- prettier-ignore -->
This version of Convex may differ from your training data: APIs, conventions and
recommended components may all have changed. Before writing any Convex code,
read `node_modules/convex/docs/what-to-use-when.md` first, then the relevant
guide in `node_modules/convex/docs/`. They match the installed version.

`node_modules/convex/docs/index.md` lists every page.

`npx convex dev` adds this block back if it's removed, so commit it with your
work.

<!-- To turn this off, run npx convex ai-files disable. -->
<!-- END:convex-agent-rules -->
