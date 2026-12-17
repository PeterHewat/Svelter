# Getting started

Starter for a product web app (SvelteKit SPA), marketing site (SvelteKit SSG), and Convex backend with Better Auth (running on Convex) for sign-in. Shipping and CI are in [ci-cd.md](./ci-cd.md).

The template includes a todo list (`/tasks`) with **guest and signed-in** access — anonymous Convex JWTs, upgrade to a Better Auth account, and CRUD — to prove the full auth stack. Use it as your setup check; extend it via [v1 specs](./spec/v1/README.md) when you build your product.

[Prerequisites](./development.md#prerequisites): Git, Bun, Node, `gh`, plus GitHub, Convex, and Cloudflare accounts. Resend (emailed codes) and a Google OAuth client (Google sign-in) are optional in development. An apex domain is optional at first — add one when you are ready for custom hostnames.

## Local development

### 1. Create the repository

Use [**this template**](https://github.com/PeterHewat/Svelter/generate) on GitHub (not **Fork**), clone your repo, then:

```bash
bun install && bun run setup
```

### 2. Setup wizard (`bun run setup`)

Safe to **re-run anytime** (resume after interruptions). Each run re-asks questions with your previous answers as defaults (press **Enter** to keep). On repos created from the GitHub template, setup also enables committing `.svelter/setup.json` for teammates (see [setup-automation.md](./setup-automation.md#sveltersetupjson-no-secrets)).

| Step           | What it does                                                                                                                                                                                                                                                             |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **CLI check**  | `gh` (global) + `bunx convex` / `bunx wrangler` (devDependencies); runs login commands when needed — continue manually if tools are missing                                                                                                                              |
| **Identity**   | Product name + tagline + optional apex domain (Enter to skip) + optional MIT LICENSE removal → `.svelter/setup.json`, `packages/config/product.ts`                                                                                                                       |
| **Convex**     | Runs `convex dev --once` (browser login if needed) → syncs `PUBLIC_CONVEX_URL` to `apps/web/.env.local`. Daily dev: `bun run dev:convex`                                                                                                                                 |
| **Codegen**    | Convex `_generated/` + optional Convex agent skills + readiness report (**exit 0** = ready for PRs)                                                                                                                                                                      |
| **GitHub**     | Sync dev CI secrets via `gh` (default **yes** first time) — `PUBLIC_CONVEX_URL`, E2E vars, `CONVEX_DEPLOY_KEY`; one-time labels (`github.syncedLabels`), merge settings (`github.syncedMergeSettings`), and branch ruleset (`github.syncedBranchRules`) on adopted repos |
| **Cloudflare** | Pages projects, zone, production custom domains, `CLOUDFLARE_*` → `gh`; **registrar nameserver pause** (explicit confirm). Staging on `staging.*.pages.dev` via CI only.                                                                                                 |
| **Production** | GitHub **`production`** environment — prod Convex + Cloudflare (`release-*`); Better Auth on Convex prod; Resend needs a verified sending domain before production sign-ups work.                                                                                        |

Dashboard URLs are printed as clickable links in setup steps — open them directly in your terminal or browser.

Details and fallbacks: [setup-automation.md](./setup-automation.md). **DNS (Cloudflare zone):** [environments.md](./environments.md#dns-cloudflare-zone).

### 3. Cloudflare

Before the Cloudflare Pages step in setup:

1. Create a free account at [dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up).
2. Setup runs `bunx wrangler login` (browser OAuth) when no API token is set, or accepts `CLOUDFLARE_API_TOKEN` from the environment.
3. **Staging and production deploys never run during setup** — only [staging.yml](../.github/workflows/staging.yml) (merge to `main`) and [release.yml](../.github/workflows/release.yml) → [deploy.yml](../.github/workflows/deploy.yml) build and upload assets.

Registrar nameserver delegation is the only Cloudflare step that still pauses for explicit confirmation when an apex domain is set.

### 4. Better Auth + Convex

Better Auth runs inside your Convex deployment (`convex/auth.ts`); there is no separate auth service. After Convex is linked, setup:

1. Sets `SITE_URL` (`http://localhost:3000`) and a generated `BETTER_AUTH_SECRET` on the dev deployment.
2. Asks for a [Resend](https://resend.com/api-keys) API key and sender (`RESEND_API_KEY`, `EMAIL_FROM`). Optional in development: without them, sign-up codes are not sent (only the E2E account can sign up).
3. Asks for an optional Google OAuth client (`GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` on Convex, `PUBLIC_GOOGLE_CLIENT_ID` in `apps/web/.env.local`). The redirect URI is `https://<deployment>.convex.site/api/auth/callback/google` — see [setup-automation.md](./setup-automation.md#google-sign-in-and-one-tap).
4. Creates the guest-session key pair (`ANON_AUTH_*`).

For Playwright tasks E2E, setup also writes `E2E_USER_EMAIL`, `E2E_USER_PASSWORD` and `E2E_AUTH_PROVISION_SECRET` to `apps/web/.env.local` and enables the dev-only provisioning route on Convex.

### 5. Run and verify the sample app

```bash
bun run dev:convex   # terminal 1
bun run dev:web      # terminal 2
bun run dev:marketing   # optional — terminal 3
```

- Web: [localhost:3000/tasks](http://localhost:3000/tasks)
- Marketing: [localhost:3001](http://localhost:3001)

Day-to-day commands: [development.md](./development.md#commands).

### 6. If setup fails

Resume `bun run setup`, or see [setup-automation.md](./setup-automation.md) for manual steps and dashboard URLs.

### 7. Before your first release

1. Green PR CI on `main` ([branch protection](./ci-cd.md#branch-protection)).
2. Merge to `main` — **Staging** deploys Convex dev + Cloudflare Pages staging + E2E ([environments.md](./environments.md)).
3. Answer **yes** on the setup **Production** step (or add secrets manually) before running **Release** — [ci-cd.md](./ci-cd.md#production-environment-secrets).

---

## Next

- [Platform setup (domains, DNS, auth)](./environments.md)
- [Releases](./ci-cd.md#manual-workflows)
- [Guest auth and tasks (v0)](./spec/v0/cross-cutting.md) — anonymous sessions, env vars, guest merge on sign-in
