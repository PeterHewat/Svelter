# Agent development procedures

Read the applicable sections before working in that area. Repository-wide rules are in [AGENTS.md](../AGENTS.md).

## Two SvelteKit apps — do not conflate modes

| App       | Path             | `ssr`            | `prerender` | Runtime server                            |
| --------- | ---------------- | ---------------- | ----------- | ----------------------------------------- |
| Product   | `apps/web`       | `false`          | —           | SPA shell on CDN                          |
| Marketing | `apps/marketing` | `true` (default) | `true`      | **None** (`adapter-static`, `csr: false`) |

Marketing builds full HTML at CI time. Product runs Convex and the Better Auth client in the browser only.

Both apps use **SvelteKit 3**: there is no `svelte.config.js`; each app's options live in `kit.config.ts`, passed to `sveltekit(kitConfig)` in `vite.config.ts` (and `vitest.config.ts`). App code imports from `#lib/…` with the file extension (`#lib/foo.ts`, `#lib/bar.svelte`), declared in the app's `package.json` `imports`; `$lib` no longer exists. Param matchers live in `src/params.ts` (`defineParams`), hook types come from `@sveltejs/kit/hooks`, and `page.url` is read-only.

## i18n

Product copy: `apps/web/src/lib/locales/*.ts`. Marketing copy: `apps/marketing/src/lib/locales/*.ts`. **All user-facing strings live in those locale files** — not in components or separate dictionary modules.

- **Canonical keys:** `en.ts` in each app; `bun run check` runs `bun scripts/assert-i18n-key-parity.ts`.
- **When adding or changing keys:** update `en.ts` and translate every other locale file in the same change — do not leave English-only copy outside `en.ts`.
- **Avoid `section: en.section` for text you expect translated** — English bleeds through at runtime. Override with `{ ...en.section, myKey: "…" }` or a fully translated tree.

## Tailwind v4

This repo uses **Tailwind CSS v4** (`@import "tailwindcss"` + `@theme` in each app's `app.css`). Do not use v3 class names.

- **Semantic tokens** from `@theme`: `bg-background`, `text-foreground`, `border-border`, `bg-muted`, `text-muted-foreground`, `bg-card`, `bg-primary`, `ring-ring`, etc. — not raw colors or arbitrary hex.
- **Gradients:** `bg-linear-to-*` (e.g. `bg-linear-to-br`), not `bg-gradient-to-*`.
- **Aspect ratio:** `aspect-16/10`, not `aspect-[16/10]`; prefer `@theme` tokens like `aspect-video` when they fit.
- **Shrink/grow:** `shrink-0` / `grow`, not `flex-shrink-0` / `flex-grow`.
- **Before adding classes:** grep existing components (`packages/utils/src/chrome.ts`, `packages/ui-svelte/`) and match their patterns.
- **After editing `.svelte` / `.css`:** if IntelliSense warns "can be written as …", use the suggested canonical form before finishing.

## E2E tests (Playwright)

Specs: `apps/web/tests/*.e2e.ts` and `apps/marketing/tests/*.e2e.ts`. Env, accessibility checks and CI: [development.md](./development.md#e2e-tests-playwright). Playwright starts its own dev server unless one is already listening on the app's port; make sure a stale server from another checkout isn't answering there.

## Dependency source (opensrc)

When SvelteKit, Svelte 5 runes, or library internals are unclear from types or docs, search the package source via the root devDependency:

```bash
rg "pattern" $(bunx opensrc path svelte)
rg "pattern" $(bunx opensrc path @sveltejs/kit)
```

Common targets: `svelte`, `@sveltejs/kit`, `@sveltejs/adapter-static`, `convex-svelte`. First use fetches and caches under `~/.opensrc/`; version resolves from `node_modules`.

## Shell and CLI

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
