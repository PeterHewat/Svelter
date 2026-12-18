# Environments and platform setup

How **development**, **staging**, and **production** map across Convex (with Better Auth), Cloudflare Pages, domains, and GitHub Actions. CI/CD workflow details live in [ci-cd.md](./ci-cd.md).

**Recommended path:** run `bun run setup` after [getting-started.md](./getting-started.md) — it walks identity, Convex + Better Auth, GitHub secrets, and Cloudflare Pages with dashboard URLs and CLI commands. Manual steps below are fallbacks.

## Overview

| Tier            | Purpose                | Convex / Auth                | Hostnames (example)                                                  |
| --------------- | ---------------------- | ---------------------------- | -------------------------------------------------------------------- |
| **Development** | Local, PR CI           | Dev deployment, Better Auth  | `localhost:3000`, `localhost:3001`                                   |
| **Staging**     | Pre-prod on fixed URLs | Same as development          | `staging.{slug}-web.pages.dev`, `staging.{slug}-marketing.pages.dev` |
| **Production**  | Customer-facing        | Prod deployment, Better Auth | `{slug}-web.pages.dev` (+ `example.com` / `www` when apex is set)    |

Replace `example.com` with your apex domain from `.svelter/setup.json`. Staging and local share the **dev** Convex database — never production data.

## Deploy triggers

| Event                | What ships | Stack                                                               |
| -------------------- | ---------- | ------------------------------------------------------------------- |
| **Merge to `main`**  | Staging    | Convex dev + Cloudflare Pages (`--branch=staging`) + E2E (Actions)  |
| **Release workflow** | Production | `release-*` tag → Convex prod + Cloudflare Pages production deploys |

There is no `preview-*` release tag. Staging always reflects the latest merge to `main`.

## Domains and DNS

For apex domain `example.com`, hostnames look like this (`{slug}` from your product name, e.g. `svelter`):

| Surface       | Staging (`--branch=staging`)         | Production (`*.pages.dev`)   | Production (custom, optional) | Pages project              |
| ------------- | ------------------------------------ | ---------------------------- | ----------------------------- | -------------------------- |
| **Web app**   | `staging.{slug}-web.pages.dev`       | `{slug}-web.pages.dev`       | `example.com`                 | `{product-slug}-web`       |
| **Marketing** | `staging.{slug}-marketing.pages.dev` | `{slug}-marketing.pages.dev` | `www.example.com`             | `{product-slug}-marketing` |

**No apex yet:** Release can deploy to `{slug}-*.pages.dev` (marketing and web sign-in both work there — see below). Add an apex later to attach custom production domains on Cloudflare.

### Production sign-in without a hosting apex

Better Auth runs on Convex, so production sign-in works on `{slug}-web.pages.dev` too: setup sets Convex prod `SITE_URL` to the apex web origin when one is set, otherwise to `https://{slug}-web.pages.dev`. Re-run setup after adding an apex so `SITE_URL` follows.

Emailed codes need **Resend** with a verified sending domain. That domain can differ from the one you host on.

### DNS (Cloudflare zone)

Keep domain registration at your registrar. Add the apex as a **Cloudflare zone** and point registrar nameservers to Cloudflare.

**Checklist:**

1. Run `bun run setup` with an apex domain — setup creates the zone (if needed), Pages projects, production custom domains, and GitHub secrets, then **pauses** until you confirm registrar nameservers point to Cloudflare.
2. At your registrar, set custom nameservers to the values setup prints (copy any email MX/TXT into Cloudflare DNS first).
3. Wait for propagation. Cloudflare shows hostnames **Active** when ready.

**No domain yet:** skip the apex prompt in setup (press Enter). Staging and production use `staging.*.pages.dev` and `{slug}-*.pages.dev`. Re-run setup with an apex to add `example.com` / `www` on Cloudflare and move production `SITE_URL` to it.

### Cloudflare Pages (web + marketing)

**Automated (`bun run setup`):** creates direct-upload Pages projects; with an apex, also creates the Cloudflare zone and production custom domains (`example.com`, `www.example.com`). Syncs `CLOUDFLARE_*` / `CF_PAGES_PROJECT_*` to repository secrets and the GitHub **`production`** environment (prod Convex + Cloudflare). **Does not build or deploy** — CI only. **Manual only:** registrar nameserver pause when an apex is set.

**Deploy model (GitHub Actions only):**

| Hostname assignment                                                  | How it updates                                                          |
| -------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `{slug}-web.pages.dev`, `{slug}-marketing.pages.dev`                 | **Release** → `release-*` tag → production `wrangler pages deploy`      |
| `example.com`, `www.example.com` (when apex configured)              | Same Release deploy — also served on custom domains attached in setup   |
| `staging.{slug}-web.pages.dev`, `staging.{slug}-marketing.pages.dev` | **Merge to `main`** → Staging workflow → deploy with `--branch=staging` |

`PUBLIC_*` values are baked at **build time in CI** — no Pages dashboard env drift. Security headers live in `apps/*/build/_headers` (generated at build). Web SPA routing uses `index.html` fallback and Cloudflare Pages built-in SPA mode (no `_redirects`).

**Auth stack by URL (web app sign-in):**

| URL                            | Convex      | Better Auth accepts the origin because                     |
| ------------------------------ | ----------- | ---------------------------------------------------------- |
| `localhost:3000`               | Development | dev `SITE_URL`                                             |
| `staging.{slug}-web.pages.dev` | Development | dev `PAGES_WEB_PROJECT` (staging origin is trusted on dev) |
| `{slug}-web.pages.dev`         | Production  | prod `SITE_URL` (no apex)                                  |
| `example.com` (when apex set)  | Production  | prod `SITE_URL` (apex)                                     |

Marketing is static SSG — no auth on marketing hostnames.

**Passkeys** bind to the host of `SITE_URL` (the WebAuthn `rpID`) and work on that host and its subdomains. On dev that is `localhost`, so the passkey buttons stay hidden on `staging.{slug}-web.pages.dev`; on production they work on the apex (or `{slug}-web.pages.dev` without one). Changing production `SITE_URL` to another host makes existing passkeys unusable, so pick the apex before users enroll them.

### Better Auth + Convex

| Deployment context | Convex env vars                                                                                                     | Web env (`apps/web`)                                    |
| ------------------ | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| **Development**    | `SITE_URL`, `BETTER_AUTH_SECRET`, `PAGES_WEB_PROJECT`, optional `RESEND_API_KEY` / `EMAIL_FROM` / `GOOGLE_CLIENT_*` | `PUBLIC_CONVEX_URL`, optional `PUBLIC_GOOGLE_CLIENT_ID` |
| **Production**     | `SITE_URL`, `BETTER_AUTH_SECRET`, `RESEND_API_KEY`, `EMAIL_FROM`, optional `GOOGLE_CLIENT_*`                        | Same names, baked in the Release build                  |

Google OAuth clients need the deployment's redirect URI, `https://<deployment>.convex.site/api/auth/callback/google`, and the web origin as an authorized JavaScript origin (for One Tap).

### Convex

| Deployment      | Used when                                                             |
| --------------- | --------------------------------------------------------------------- |
| **Development** | Local, PR CI, merge to `main` (`CONVEX_DEPLOY_KEY` repository secret) |
| **Production**  | `release-*` releases (`CONVEX_DEPLOY_KEY` in GitHub `production` env) |

### GitHub environments

| Scope                | Secrets    | Used for                                                |
| -------------------- | ---------- | ------------------------------------------------------- |
| **Repository**       | Dev stack  | PR CI, Staging (Convex + Pages staging + E2E on `main`) |
| **`production` env** | Prod stack | `release-*` Release deploys only                        |

Details: [ci-cd.md](./ci-cd.md#repository-secrets).

### Cross-app origins (marketing ↔ product)

Cross-app links resolve **at runtime** from the current URL (port ±1, `-web`/`-marketing` swap on `*.pages.dev`). Apex production release bakes marketing CTAs and canonical URLs via `APEX_DOMAIN` in the deploy-marketing action. See `packages/config/cross-app-origin.ts` and [configuration.md](../apps/marketing/src/content/docs/configuration.md).

## First-time checklist

1. `bun run setup` through Convex + Better Auth, Cloudflare Pages, GitHub + **production** environment secrets.
2. Staging URLs (`staging.*.pages.dev`) after first merge to `main`; production URLs (`{slug}-*.pages.dev`) after **Release**.
3. Optional: apex DNS (`example.com`, `www`) after re-run setup with a domain.
4. Merge a PR to `main` → **Staging** workflow green.
5. **Release** workflow → `release-*` tag.

---

## Next

- [ci-cd.md](./ci-cd.md)
- [getting-started.md](./getting-started.md)
- [development.md](./development.md#e2e-tests-playwright)
