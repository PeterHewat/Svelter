# Development reference

## Agent workflow

Extended rules for Cursor, Claude Code, and Copilot (trimmed summary in [AGENTS.md](../AGENTS.md)).

### Formatting

`bun fmt` is the formatter, configured in the `[fmt]` section of `bunfig.toml` (Prettier-compatible options; Svelte, Tailwind class sorting and import sorting are built in; `.gitignore` is honoured). Imports are grouped as `node:` builtins, packages, then local `#lib` / relative paths; side-effect imports such as CSS keep their place. Turn off your editor's organize-imports on save, or it will fight this order. Nobody formats by hand: `bun run check` formats the tree first and the pre-commit hook formats staged files. CI runs `bun fmt --check` via `bun run format`.

### Verify gate (full)

Path-scoped tests after `bun run check` (summary in [AGENTS.md](../AGENTS.md#verify-gate)):

| Touched paths                                        | Command                                                                           |
| ---------------------------------------------------- | --------------------------------------------------------------------------------- |
| `convex/**`                                          | `bun run --filter @repo/convex test`                                              |
| `apps/web/**`                                        | `bun run --filter @repo/web test` (+ `@repo/ui-svelte` / `@repo/utils` if edited) |
| `apps/marketing/**`                                  | `bun run --filter @repo/marketing test`                                           |
| `packages/utils/**`, `packages/ui-svelte/**`         | matching `--filter`                                                               |
| `packages/config/**`, `packages/env-core/**`         | `bun run test:packages`                                                           |
| Multiple packages, root tooling, or finishing a task | `bun run verify`                                                                  |

### Code review tooling

- Review only — not for commits, tests, or pushes
- Skip for trivial edits or when fixing a prior review
- Prefer `/local-review-uncommitted` for uncommitted work; `/local-review` for branch changes

### Windows quirks

Windows 11+, Developer Mode activated, and latest Git for Windows.

Prefix Bash commands with `bash -c "..."` when a shell alias would break POSIX tools (no-op on macOS/Linux).

## Commands

Repo root ([package.json](../package.json)):

```bash
# Quality gate
bun run check                       # codegen + lint + typecheck + i18n parity + docs links (CI + default agent gate)
bun run verify                      # labelled full gate: check steps, all tests, app builds + JS budgets

# Dev
bun run dev:convex            # Convex (repo root)
bun run dev:web               # Web dev :3000, preview :4000
bun run dev:marketing         # Marketing dev :3001, preview :4001

# Lint / format
bun run lint                  # bun lint (repo root, .oxlintrc.json)
bun run format                # bun fmt --check
bun run format:fix            # bun fmt

# Codegen / typecheck
bun run codegen               # generate Convex (when linked), assert artifacts
bun run typecheck             # scripts/ + every workspace's typecheck (artifacts must already exist)

# Test
bun run test                  # all workspaces with a test script
bun run test:web              # @repo/web + ui-svelte + utils
bun run test:packages         # @repo/config + env-core
bun run test:integration      # @repo/utils integration tests only
bun run --filter @repo/web test     # scoped (mirror CI path detection)

# E2E
bun run e2e:install           # Playwright Chromium + Firefox (once per machine)
bun run --filter @repo/web e2e

# Dependencies
bun install                   # install workspaces
bun run outdated              # list available updates
bun run update                # bump within semver ranges in package.json
bun run audit                 # security audit (CI uses --audit-level=high)

# Build / clean
bun run build:all             # each workspace build script (app bundles, Convex type check)
bun run clean                 # rm node_modules — then bun install

# Per workspace
bun run --filter @repo/web build        # Vite production build
bun run --filter @repo/web e2e          # Playwright (web)
bun run --filter @repo/marketing e2e    # Playwright (marketing)

# Setup — getting-started.md (identity, Convex, GitHub, Cloudflare, DNS hints)
bun run setup          # interactive wizard + readiness (re-run anytime; Enter keeps defaults)
```

## Prerequisites

### Local tooling

| Tool                                                                | How to run      | Install                                                                                                                                                      |
| ------------------------------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [Git](https://git-scm.com/download/)                                | `git`           | System package                                                                                                                                               |
| [Bun](https://bun.sh/)                                              | `bun`           | Match `.bun-version` (>= 1.5.0)                                                                                                                              |
| [Node.js](https://nodejs.org/)                                      | `node`          | **24** (`.node-version`)                                                                                                                                     |
| [GitHub CLI](https://cli.github.com/)                               | `gh`            | **Global** — not on npm; `brew install gh` (macOS) or [install guide](https://cli.github.com/manual/gh_installation). Used for `gh secret set` and repo API. |
| [Convex CLI](https://docs.convex.dev/cli)                           | `bunx convex`   | Root `devDependency` — `bun install`                                                                                                                         |
| [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/) | `bunx wrangler` | Root `devDependency` — `bun install`                                                                                                                         |

Repo-pinned CLIs use the versions in root `package.json`. **`gh` is the exception** — GitHub ships it as a standalone binary (not a supported npm/bun devDependency), so install it once per machine.

### Accounts (free tiers; signup in the wizard if needed)

- [GitHub](https://github.com/) — template repo + `gh auth login`
- [Convex](https://convex.dev/) — browser login during the Convex setup step
- [Resend](https://resend.com/signup) — sends sign-up and password-reset codes (optional in development, needed for production)
- [Google Cloud](https://console.cloud.google.com/apis/credentials) — optional OAuth client for Google sign-in
- [Cloudflare](https://dash.cloudflare.com/sign-up) — account before the Cloudflare Pages step (`bunx wrangler login` or API token)
- **Apex domain** (optional at first) — when set, setup adds the zone on Cloudflare and pauses for DNS confirmation

CI and local scripts use the same Node/Bun major versions. Recommended editors: [VS Code](https://code.visualstudio.com/) or [Cursor](https://cursor.com/) (Copilot reads root [AGENTS.md](../AGENTS.md)).

## Tailwind and UI

Semantic tokens (avoid arbitrary values): `text-primary`, `bg-muted`, `rounded-md`, spacing scale, typography utilities.

- **Web:** Tailwind v4 `@theme` in `apps/web/src/app.css` + `@repo/tokens/theme.css`
- **Marketing:** same tokens in `apps/marketing/src/app.css`
- **Class merging:** `cn()` from `@repo/utils`

Shared Svelte components live in `packages/ui-svelte/src/`. Icons are in `icons/` (stroke icons size through `chromeIconClass`, color from `currentColor`); import them from the barrel:

```svelte
<script lang="ts">
  import { Button, CopyIcon } from "@repo/ui-svelte";
</script>

<Button variant="primary"><CopyIcon class="h-4 w-4" /> Copy</Button>
```

### Logo and favicons

`packages/config/brand/logo.svg` is the single source. After replacing it, run `bun run generate:brand` to write `favicon.svg`, `favicon.ico` (16/32/48 px), `logo.png` (64 px, used by `SiteLogo`) and `apple-touch-icon.png` (180 px) into both apps' `static/`, then commit the results.

Marketing content: `apps/marketing/src/routes/`, shared theme in `src/app.css`. Stack notes: [apps/marketing/README.md](../apps/marketing/README.md).

## Typed environment (`@repo/utils/env`)

Generic loader for non-Vite contexts (do not use raw `process.env` in app code). Web and Convex have dedicated wrappers — see [monorepo-structure.md#environment-variables-three-layers](./monorepo-structure.md#environment-variables-three-layers).

```ts
import { asBoolean, asInt, asString, loadEnv } from "@repo/utils/env";

const env = loadEnv({
  PUBLIC_CONVEX_URL: { key: "PUBLIC_CONVEX_URL", parse: asString },
  ENABLE_EXPERIMENTS: {
    key: "ENABLE_EXPERIMENTS",
    parse: asBoolean,
    optional: true,
    defaultValue: false,
  },
  PORT: { key: "PORT", parse: asInt, optional: true, defaultValue: 3000 },
});
```

## Convex patterns

Sample schema and handlers: `convex/schema.ts`, `convex/tasks.ts`, `convex/model/tasks.ts`. Auth: `convex/lib/auth.ts`. Env and deployment: [getting-started.md](./getting-started.md) · [convex/README.md](../convex/README.md).

**Client:** `useQuery` / `useConvexClient().mutation` for data; `useAppAuth()` / `authClient` (`$lib/auth-client`) for auth — not `fetch` + `$effect` polling.

**Unit tests** (`convex-test`, `withIdentity`):

```ts
import { convexTest } from "convex-test";
import { expect, test } from "vitest";

import { api } from "./_generated/api";
import { modules } from "./_test.setup";
import schema from "./schema";

test("create inserts a task for the signed-in user", async () => {
  const t = convexTest(schema, modules).withIdentity({ subject: "user_abc" });
  const id = await t.mutation(api.tasks.create, { title: "Test task" });
  expect(id).toBeDefined();
});
```

## E2E tests (Playwright)

CI: [ci-cd.md](./ci-cd.md#e2e-tests-playwright).

Web specs: `apps/web/tests/*.e2e.ts` via `playwright.config.ts`. Env vars: comments in [apps/web/.env.example](../apps/web/.env.example); base setup in [getting-started.md](./getting-started.md).

1. Run `bun run setup`. It writes `E2E_USER_EMAIL` (an `e2e.test@…` address), `E2E_USER_PASSWORD` and `E2E_AUTH_PROVISION_SECRET` to `apps/web/.env.local`, enables the dev-only provisioning route on the dev Convex deployment, and syncs repository secrets via `gh`.
2. Run:

```bash
bun run e2e:install
bun run --filter @repo/web e2e
```

The `auth setup` project creates the test account through the dev-only `/auth/e2e/provision` route, signs in through the dialog and saves the session; `tasks.e2e.ts` reuses it against your **dev** Convex deployment (`PUBLIC_CONVEX_URL` from `bun run dev:convex` — never production). It runs only when E2E env is set; otherwise Playwright runs **UI-only** (`home.e2e.ts`, `routing.e2e.ts`, `accessibility.e2e.ts`). Signed-out suites run in Chromium and Firefox.

**Accessibility:** `accessibility.e2e.ts` in each app runs [axe](https://github.com/dequelabs/axe-core) (WCAG 2.1 A/AA) on the main pages in light and dark themes and fails on any violation. Marketing runs with reduced motion so scroll-reveal sections are scanned in their final colors.

Playwright does **not** run on pull requests. In CI: Actions → **E2E** → **Run workflow** ([ci-cd.md](./ci-cd.md#e2e-tests-playwright)); UI-only runs without secrets; full suite needs [repository secrets](./ci-cd.md#repository-secrets) including `CONVEX_DEPLOY_KEY`.

PR CI runs `test:coverage` for every workspace on every pull request; no coverage thresholds are enforced.

Re-run `bun run setup` when local setup is complete ([getting-started.md](./getting-started.md)).

CSP on deploys: `packages/config/pages-edge.ts` → `apps/{web,marketing}/build/_headers` — [prompts/security-review.md](../prompts/security-review.md). Marketing allows inline scripts only by the SHA-256 hashes `packages/config/csp-hashes.ts` finds in the built HTML; JSON-LD blocks are data and need none. Web does the same for its inline bootstrap script and allows Google Identity Services for One Tap.

### Visual regression

Not included in this template. Playwright visual snapshots are not wired in CI. Add your own `*.visual.e2e.ts` files and tag tests with `@visual` if you need them.

### Unit vs integration tests

- Default: `bun run test` (unit tests; `*.integration.test.ts` excluded in `@repo/utils`)
- Integration: `bun run test:integration` (also in CI when web/shared paths change — [ci-cd.md](./ci-cd.md#ci-behavior))
- Web stack: `bun run test:web`

Unit tests run on `bun test`. Test files import from `"vitest"`, a module Bun provides (`vi.mock`, `vi.fn`, `vi.stubEnv`, fake timers), so there is no Vitest package; editors get its types from `bun-types/vitest`. Each workspace's `bunfig.toml` `[test]` section holds what a `vitest.config.ts` would (DOM environment, preload files, ignored paths, coverage), and the scripts pass `--isolate` so every test file starts with fresh globals and module mocks. Marketing preloads `test-preload.ts`, which defines the globals Vite bakes in at build time.

To stop `convex-svelte` hooks reaching a live deployment, preload `@repo/test-utils/convex-svelte-setup` ([packages/test-utils/README.md](../packages/test-utils/README.md)) and override its mocks per test. `bun test` does not compile `.svelte` files, so Svelte component tests need a Bun Svelte plugin added to that workspace's preload.

### Optional: Chrome DevTools MCP

```bash
code --add-mcp '{"name":"chrome-devtools-mcp","command":"npx","args":["-y","chrome-devtools-mcp@latest"]}'
```

## JavaScript budgets

Each app's `build` ends with [scripts/check-bundle-budget.ts](../scripts/check-bundle-budget.ts), which fails when the gzip JavaScript of the heaviest prerendered page (initial) or of the whole build (total, lazy chunks included) goes over that app's budget. Budgets sit about 10% above the measured size. Raise one only in the PR that needs it, with a note in the script saying what the new bytes are for.
