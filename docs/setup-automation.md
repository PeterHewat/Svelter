# Setup automation

What `bun run setup` automates, what stays manual, and dashboard URLs for fallbacks.

**Related:** [getting-started.md](./getting-started.md), [environments.md](./environments.md), [ci-cd.md](./ci-cd.md)

## Development vs Production during setup

Setup configures **two stacks**. Staging (`staging.*.pages.dev` on merge to `main`) uses the **Development** stack — not a third Convex deployment.

| Setup step                        | Stack                  | What it configures                                                                                     |
| --------------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------ |
| Convex + Better Auth              | **Development**        | Convex **dev** deployment, Better Auth env (`SITE_URL`, secret, Resend, Google), `apps/web/.env.local` |
| GitHub Actions repository secrets | **Development**        | PR CI, Playwright, staging deploys on `main`                                                           |
| Cloudflare Pages                  | **Production hosting** | Pages projects, apex DNS, deploy tokens (used by **both** staging branch deploys and release deploys)  |
| Production (release-* tags)       | **Production**         | Convex **prod**, Better Auth env on prod, GitHub **`production`** environment secrets                  |

**Is Production fully set up?**

| Path                                            | Development                                     | Production                                                                                                                           |
| ----------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| **Happy path + apex**                           | Complete when dev CI + Cloudflare flags are set | Complete when `github.syncedSecrets.production` and `cloudflare.dnsConfigured` — re-run setup if summary lists production follow-ups |
| **Happy path, no apex**                         | Complete when dev CI + Cloudflare flags are set | **Incomplete** until production secrets sync — setup exits 0 but prints production follow-ups; re-run when ready for `release-*`     |
| **Troublesome path** (ACTION REQUIRED / exit 1) | Incomplete until CI + Cloudflare sync           | Incomplete — fix blocking steps and re-run                                                                                           |

**Development pipeline complete** when `github.syncedSecrets.repo`, `github.syncedSecrets.cloudflare`, `github.syncedLabels`, and `cloudflare.synced` are all true — setup **exits 1** otherwise. **Production pipeline** is reported separately; when incomplete, setup exits 0 after development is ready but lists what to finish on the next `bun run setup`.

## Wizard behavior

- **Idempotent** (safe to re-run anytime): should not rotate existing secrets, corrupt `.svelter/setup.json`, or worsen secret placement. Interrupted runs resume; create-or-skip steps skip when already done. Prompts still run (with saved defaults). GitHub CI secrets and Cloudflare Pages are **required** for a successful development pipeline — declining them pauses setup.
- **Interactive** (local TTY): prompts run each time; previous answers from `.svelter/setup.json` are defaults (Enter keeps them).
- **Non-TTY** (CI, piped stdin): skip prompts; use existing `.svelter/setup.json` and env only. GitHub Actions secret sync, Cloudflare bootstrap, and production bootstrap require an interactive TTY — or pass `--sync-secrets` when `gh` / `CLOUDFLARE_API_TOKEN` are already set.
- Dashboard URLs appear as clickable links in setup output. Manual tiers:
  - **ACTION REQUIRED** — setup **exits**; finish the step, then re-run `bun run setup` (Convex not linked, Cloudflare zone missing, registrar nameservers not delegated, etc.).
  - **→** (immediate) — do this **now** before the next prompt in the same run (e.g. create GCP OAuth client, then paste credentials; create Cloudflare zone in dashboard, then confirm lookup).
  - **→ Follow up:** — optional or informational only; setup continues (agent skills install warnings, production pipeline follow-ups when development is already ready).

Step-by-step summary: [getting-started.md](./getting-started.md#2-setup-wizard-bun-run-setup).

## Config persistence

### `.svelter/setup.json` (no secrets)

Created on first `bun run setup`. Stores product identity, Cloudflare Pages project names, and which bootstrap steps already ran so re-runs stay idempotent. The file never contains API keys or tokens.

**Git:** The upstream **Svelter** repository keeps `.svelter/setup.json` in [`.gitignore`](../.gitignore). When you create **your own repo** with GitHub **Use this template** ([getting-started.md](./getting-started.md#1-create-the-repository)), the first `bun run setup` removes that gitignore entry so you can commit `setup.json` for teammates.

```json
{
  "productName": "My App",
  "productTagLine": "Short marketing tagline",
  "apexDomain": "example.com",
  "github": {
    "org": "acme",
    "repo": "my-app",
    "syncedLabels": true,
    "syncedMergeSettings": true,
    "syncedBranchRules": true,
    "syncedSecrets": {
      "repo": true,
      "production": true,
      "cloudflare": true
    }
  },
  "cloudflare": {
    "synced": true,
    "dnsConfigured": true,
    "accountId": "…",
    "projectNameWeb": "my-app-web",
    "projectNameMarketing": "my-app-marketing"
  },
  "removeMitLicense": true
}
```

- `github.syncedLabels` — issue/PR labels created via `gh label create` (one-time).
- `github.syncedMergeSettings` — squash-only merge settings via `gh api` (one-time; adopted repos only).
- `github.syncedBranchRules` — `main` branch ruleset (linear history, PRs, `CI required`) via `gh api` when the plan allows (one-time; adopted repos only).
- `github.syncedSecrets.repo` — repository secrets for PR CI / E2E (dev Convex + E2E account).
- `github.syncedSecrets.cloudflare` — repository secrets for Cloudflare Pages deploy workflows.
- `github.syncedSecrets.production` — GitHub **production** environment secrets for `release-*` releases.
- `cloudflare.synced` — Pages projects and domains configured (not a GitHub sync step).
- `cloudflare.dnsConfigured` — Cloudflare DNS / custom domains confirmed when an apex domain is set.

Also writes `packages/config/product.ts`, rebrands `README.md` when adopting the template into your own repo, and optionally replaces MIT [`LICENSE`](../LICENSE).

### Secrets (never in `.svelter/`)

| Location               | Contents                                                                                                     |
| ---------------------- | ------------------------------------------------------------------------------------------------------------ |
| `apps/web/.env.local`  | `PUBLIC_*`, `E2E_*`, optional `RESEND_API_KEY` / `EMAIL_FROM` / `GOOGLE_OAUTH_*` that setup copies to Convex |
| Root `.env.local`      | `CONVEX_DEPLOYMENT`, optional `CONVEX_DEPLOY_KEY`                                                            |
| Convex environment     | `BETTER_AUTH_SECRET`, `RESEND_API_KEY`, `GOOGLE_CLIENT_SECRET`, `ANON_AUTH_PRIVATE_KEY`, …                   |
| GitHub Actions secrets | CI and deploy keys                                                                                           |
| CI build env (Actions) | `PUBLIC_*` baked at compile time — not Pages dashboard                                                       |

---

## Automated vs manual

### Still manual or checklist-only

| Area                     | Today                                                                                                                                                                                                                                                                  |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Account signup / billing | Convex, Cloudflare, GitHub, Resend, Google Cloud dashboards                                                                                                                                                                                                            |
| Convex first link        | Setup runs `convex dev --once` (OAuth in the same terminal), then sets the Better Auth env and re-pushes                                                                                                                                                               |
| Better Auth secret       | Generated once per deployment (`BETTER_AUTH_SECRET`); never rotated by re-runs                                                                                                                                                                                         |
| Resend                   | Prompts for an API key and sender per deployment — optional on development, required on production ([details](#email-resend))                                                                                                                                          |
| Google sign-in + One Tap | Prints the redirect URI and JavaScript origin, prompts for the OAuth client — optional ([details](#google-sign-in-and-one-tap))                                                                                                                                        |
| Apex domain              | Optional in identity wizard (Enter to skip). Prints a **Cloudflare-first DNS** checklist when set. Re-run setup to add a domain later.                                                                                                                                 |
| DNS at registrar         | When apex is set: setup creates the Cloudflare zone (API or **Domains → Add a domain**), creates **Pages CNAMEs** (proxied apex + www), attaches Pages domains, then **pauses** with generic registrar nameserver steps until you confirm (`cloudflare.dnsConfigured`) |
| E2E test user            | Wizard defaults `e2e.test@{apex}` when apex is set, else `e2e.test@example.com`; generates the password and provisioning secret. Playwright creates the account itself through the dev-only route                                                                      |
| Org GitHub policies      | Org-wide rulesets or policies that override repository settings — outside setup                                                                                                                                                                                        |

### Feasibility summary

| Category   | Examples                                                                                                                                                                                                                                                                    |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Script** | `PRODUCT_NAME`, `PRODUCT_TAGLINE`, `.env.local`, `convex env set` (Better Auth, guest keys, E2E), deploy keys, `gh secret set`, `gh label create`, GitHub merge settings + `main` ruleset (`github.syncedMergeSettings`, `github.syncedBranchRules`), Pages domains via API |
| **Guided** | Inline Convex link, `wrangler login` or Cloudflare API token paste, DNS, Resend API key, **Google Cloud OAuth client** (JavaScript origin + redirect URI)                                                                                                                   |
| **Manual** | Account signup, registrar nameserver change (when apex is set), Resend sending-domain verification, `release-*` release approval, org-wide GitHub policy overrides, Google Cloud project/consent screen                                                                     |

---

## Platform URLs

Placeholders: `{org}`, `{repo}`, `{apex}`, `{cf-account}`, `{pages-web-project}`, `{pages-marketing-project}`.

**Derived hostnames** from apex `example.com`: see [environments.md](./environments.md#domains-and-dns).

| Surface   | Staging (merge to `main`)            | Production (`*.pages.dev`)   | Production (custom, optional) |
| --------- | ------------------------------------ | ---------------------------- | ----------------------------- |
| Web       | `staging.{slug}-web.pages.dev`       | `{slug}-web.pages.dev`       | `example.com`                 |
| Marketing | `staging.{slug}-marketing.pages.dev` | `{slug}-marketing.pages.dev` | `www.example.com`             |

Without an apex, production `SITE_URL` is `https://{slug}-web.pages.dev` and sign-in works there. Re-run setup after adding an apex so `SITE_URL` moves to it.

### Better Auth

Better Auth runs inside Convex as the [`@convex-dev/better-auth`](https://labs.convex.dev/better-auth) component; its routes live on `https://<deployment>.convex.site/api/auth/*`. Setup sets, per deployment:

| Variable                                                  | Development                               | Production                                           |
| --------------------------------------------------------- | ----------------------------------------- | ---------------------------------------------------- |
| `SITE_URL`                                                | `http://localhost:3000`                   | Apex web origin, else `https://{slug}-web.pages.dev` |
| `BETTER_AUTH_SECRET`                                      | Generated                                 | Generated                                            |
| `PAGES_WEB_PROJECT`                                       | Web Pages project (trusts staging origin) | —                                                    |
| `RESEND_API_KEY`, `EMAIL_FROM`                            | Optional                                  | Required                                             |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`                | Optional                                  | Optional                                             |
| `E2E_AUTH_PROVISION_ENABLED`, `E2E_AUTH_PROVISION_SECRET` | Set for Playwright                        | Never                                                |

#### Email (Resend)

Sign-up verification and password reset send 6-digit codes through [Resend](https://resend.com). Create an API key at [resend.com/api-keys](https://resend.com/api-keys) and verify the sending domain at [resend.com/domains](https://resend.com/domains); add its DNS records in Cloudflare when your domain is there. `EMAIL_FROM` defaults to `{Product} <noreply@{apex}>`.

On development, without Resend, codes are skipped while `SITE_URL` is local, so only the E2E account (marked verified by the provisioning route) can sign up. Production refuses to send without a key, so setup reports the Production step as partial until both values are set. Setup reads `RESEND_API_KEY` / `EMAIL_FROM` from `apps/web/.env.local` for development.

#### Google sign-in and One Tap

Optional on both stacks. Create a **Web application** OAuth client in [Google Cloud → Credentials](https://console.cloud.google.com/apis/credentials) (configure the consent screen first on a new project):

- **Authorized JavaScript origins:** the web origin (`http://localhost:3000`, the staging origin, the production origin) — One Tap needs it.
- **Authorized redirect URI:** `https://<deployment>.convex.site/api/auth/callback/google` — one per Convex deployment.

Setup prints both values, then prompts for the client ID and secret, or reads `GOOGLE_OAUTH_DEVELOPMENT_CLIENT_ID` / `_SECRET` (or `GOOGLE_OAUTH_PRODUCTION_*`) from `apps/web/.env.local`. It sets `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` on Convex and `PUBLIC_GOOGLE_CLIENT_ID` in the web env and GitHub secrets. Without it, the Google button and One Tap stay hidden.

**Best practice:** two OAuth clients in the same GCP project — `{Product} (Development)` and `{Product} (Production)`, each with its own deployment's redirect URI.

### Convex

| Step                    | URL                                                                                          |
| ----------------------- | -------------------------------------------------------------------------------------------- |
| Dashboard               | [dashboard.convex.dev](https://dashboard.convex.dev)                                         |
| Login (CLI)             | `bunx convex login`                                                                          |
| Link / dev deployment   | `bun run dev:convex`                                                                         |
| Dev deployment settings | [Deployment settings](https://dashboard.convex.dev/t/{team}/{project}/{deployment}/settings) |
| Environment variables   | …/settings/environment-variables                                                             |
| Deploy keys             | …/settings/deploy-keys                                                                       |

When linked, setup runs (secrets go through stdin, never argv):

```bash
bunx convex env set SITE_URL http://localhost:3000
bunx convex env set BETTER_AUTH_SECRET   # generated
bunx convex deployment token create github-ci --save-env
```

Setup also generates `ANON_AUTH_JWKS` and `ANON_AUTH_PRIVATE_KEY` on the **dev** deployment (guest JWT signing; the issuer is derived in code as `<CONVEX_SITE_URL>/anonymous`). The **Production** setup step repeats the pair on the **prod** deployment.

### Cloudflare Pages

| Step            | URL                                                                                  |
| --------------- | ------------------------------------------------------------------------------------ |
| Sign up         | [dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up)                   |
| Dashboard       | [dash.cloudflare.com](https://dash.cloudflare.com)                                   |
| API tokens      | [Profile → API Tokens](https://dash.cloudflare.com/profile/api-tokens) (CI fallback) |
| CLI login       | `bunx wrangler login` (setup uses OAuth session when no token is set)                |
| Workers & Pages | Account → Workers & Pages                                                            |
| Direct upload   | Create project **without** Git; deploy via `wrangler pages deploy` in GitHub Actions |

### GitHub

| Step            | URL                                                                                                |
| --------------- | -------------------------------------------------------------------------------------------------- |
| Actions secrets | [Repository secrets](https://github.com/{org}/{repo}/settings/secrets/actions)                     |
| Environments    | [Environments](https://github.com/{org}/{repo}/settings/environments)                              |
| CLI auth        | `gh auth login -s repo,workflow` (setup requests both scopes)                                      |
| Branch rules    | [Rulesets](https://github.com/{org}/{repo}/settings/rules) — setup creates `main` on adopted repos |

Setup creates the **`production`** environment via `gh api` when your token has `repo` + `workflow`. If creation fails with Forbidden, confirm scopes with `gh auth status` and run `gh auth refresh -h github.com -s repo,workflow`.

On repos created from this template (not `PeterHewat/Svelter`), setup also configures **Pull Requests** (squash merge only, auto-merge, delete head branches, suggest updating branches) and a repository **ruleset** named `main` on the default branch: linear history, pull request required, status check **`CI required`**. Requires repository **admin** access; failures print a manual checklist and do not block the development pipeline. Policy definitions: [`packages/config/github-repo-policy.ts`](../packages/config/github-repo-policy.ts). See [ci-cd.md](./ci-cd.md#branch-protection).

---

## CLI prerequisites

| Tool     | Login                                                  |
| -------- | ------------------------------------------------------ |
| `gh`     | `gh auth login -s repo,workflow`                       |
| Convex   | `bunx convex login`                                    |
| Wrangler | `bunx wrangler login` or `CLOUDFLARE_API_TOKEN` in env |

Setup probes these at the start of each interactive run. Missing tools print macOS `brew install …` hints or official docs URLs; you can continue in manual mode.

---

## Apex domain and DNS (Cloudflare-first)

When you set an apex domain in the identity wizard, setup assumes **DNS is hosted on Cloudflare**, not at your registrar. **You do not add CNAMEs by hand** — setup creates the Pages DNS records via the Cloudflare API. Your only manual DNS step is pointing **registrar nameservers** at Cloudflare when prompted.

1. **Cloudflare zone** — setup tries the API; fallback is Dashboard → **Domains → Add a domain** (not Workers & Pages). `wrangler login` can create Pages projects but **cannot** create DNS zones.
2. **Cloudflare Pages custom domains** — setup attaches `example.com` → web project and `www.example.com` → marketing project via API. Dashboard fallback (Custom domains tab on each Pages project) appears only if the API step fails.
3. **Pages DNS records** — proxied CNAMEs in Cloudflare DNS (`example.com` → `{web}.pages.dev`, `www` → `{marketing}.pages.dev`) are created automatically when the API token has Zone → DNS → Edit.
4. **Resend sending domain** — add the DKIM / SPF records Resend shows for your domain in Cloudflare DNS (manual; Resend lists them on the domain page).
5. **Registrar** — setup prints **generic** nameserver steps (wording varies by OVH, Namecheap, etc.): switch to custom nameservers using the two values Cloudflare assigns **your** zone (copy from the zone Overview — do not use example hostnames from docs).

Re-run `bun run setup` after the zone exists and after registrar nameservers propagate.

---

## Setup flow

```mermaid
flowchart TD
  start[bun run setup] --> cli[CLI prerequisites gh convex wrangler]
  cli --> identity[Prompt product name tagline optional apex]
  identity --> scaffold[Copy .env.local if missing]
  scaffold --> convex{Convex linked?}
  convex -->|no| convexLink[convex dev --once OAuth link]
  convex -->|yes| sync[Better Auth env + guest keys + PUBLIC_CONVEX_URL]
  convexLink --> sync
  sync --> codegen[generate.ts + agent skills]
  codegen --> readiness[readiness report]
  readiness --> ci{Push GitHub secrets?}
  ci -->|yes| ghSecrets[gh secret set from local env]
  ci -->|no| done[Exit 0 or 1]
  ghSecrets --> cf{Cloudflare token?}
  cf -->|yes| cfBootstrap[Pages projects + domains + gh secrets]
  cf -->|no| checklist[Print Cloudflare + DNS checklist]
  cfBootstrap --> prod{Configure production?}
  prod -->|yes| prodSecrets[Better Auth on Convex prod + gh secret set --env production]
  prod -->|no| done
  prodSecrets --> done
  checklist --> done
```

Identity also writes `PRODUCT_TAGLINE` to `packages/config/product.ts`, the marketing hero and page title, and the GitHub repo **About** description (via `gh api` when `gh auth login` is active).

---

## CLI reference

```bash
# Identity + readiness wizard (re-run anytime; Enter keeps previous answers)
bun run setup

# Non-interactive secret sync (requires gh auth + local env; skips confirm prompts)
bun run setup -- --sync-secrets

# Convex (repo-pinned — bunx)
bun run dev:convex
bunx convex env set SITE_URL http://localhost:3000
bunx convex deployment token create github-ci --save-env

# GitHub (global gh)
gh auth login -s repo,workflow
gh secret set CONVEX_DEPLOY_KEY < deploy-key.txt
gh secret set PUBLIC_CONVEX_URL --body "https://….convex.cloud"

# Cloudflare (repo-pinned — bunx)
bunx wrangler login
export CLOUDFLARE_API_TOKEN=…   # optional CI fallback
export CLOUDFLARE_ACCOUNT_ID=…
bunx wrangler pages deploy apps/web/build --project-name=my-app-web --branch=staging
```

---

## Security

- Never log secret values; mask them in prompts.
- Deploy keys, `BETTER_AUTH_SECRET` and the Resend / Google secrets only in `.env.local`, the Convex environment, GitHub Secrets, or CI env — never in `.svelter/setup.json`.
- `gh secret set` reads from stdin or env vars, not echo.
- Preview/dev share the E2E account and Convex dev — never prod credentials in repository secrets ([environments.md](./environments.md)).
