# Convex

Backend for the web app. Setup: [docs/getting-started.md](../docs/getting-started.md).

```text
convex/
  schema.ts        # users, tasks, securityHistory, clientErrors tables (starter — extend for your domain)
  convex.config.ts # components: betterAuth (local, ./betterAuth), rateLimiter
  betterAuth/      # Better Auth component installed locally so its schema holds passkeys
  auth.ts          # Better Auth: email + password, emailed codes, Google, passkeys, session history hooks, JWT for Convex
  securityHistory.ts # sign-in / sign-out events per account (written by auth hooks, listed on /user)
  auth.config.ts   # Better Auth JWT + optional anonymous (customJwt) providers
  emails.ts        # Resend delivery for verification / password-reset codes
  http.ts          # HTTP actions: Better Auth routes (/api/auth/*), /auth/anonymous, dev-only E2E provisioning
  crons.ts         # Scheduled jobs
  tasks.ts         # sample — list/create/update/remove (delete with the tasks slice)
  users.ts         # accountStatus, profile sync from Better Auth, anonymous + guest-merge mutations
  e2e_auth.ts      # dev-only helpers for the Playwright account
  lib/
    auth.ts            # requireIdentity / requireUser / requireGuestStatus (re-checks the Better Auth session)
    anon_auth.ts       # anonymous JWT subject / issuer helpers
    anon_issuer.ts     # guest JWT issuer (`<CONVEX_SITE_URL>/anonymous`)
    anonymous_session.ts # mints guest JWTs (RS256 via jose) for the HTTP action
    better_auth_rate_limit.ts # Better Auth rate-limit rules (stored in Convex)
    trusted_origins.ts # browser origins Better Auth accepts (from SITE_URL)
    passkey_rp.ts      # WebAuthn rpID (SITE_URL host) and the origins that share it
    security_history.ts # event / sign-in method mapping, pruning (50 events, 90 days)
    env.ts             # requireEnv — dashboard env
    validation.ts       # task title/description length limits
    constants.ts       # task quotas, JWT audience, anon id prefix
  model/
    tasks.ts          # owned-task loading, build/patch, completion filter
    users.ts          # user lookup/create, profile mapping from Better Auth, guest detection
    user_deletion.ts  # deletes a user's rows when the account is deleted
  _test.setup.ts      # convex-test module glob (excludes tests + _generated)
  *.test.ts           # convex-test suites (bun test)
```

Env (Convex dashboard, per deployment — dev and production each need their own values; `bun run setup` syncs both):

| Variable                                                  | Purpose                                                                                    |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `SITE_URL`                                                | Web app origin (`http://localhost:3000` on dev); Better Auth trusts it and redirects to it |
| `BETTER_AUTH_SECRET`                                      | Signs Better Auth sessions and tokens (random, 32 bytes)                                   |
| `RESEND_API_KEY`, `EMAIL_FROM`                            | Sends verification and password-reset codes (required on production)                       |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`                | Optional Google sign-in                                                                    |
| `PAGES_WEB_PROJECT`                                       | Dev only: trusts the staging Pages origin                                                  |
| `E2E_AUTH_PROVISION_ENABLED`, `E2E_AUTH_PROVISION_SECRET` | Dev only: lets Playwright create its verified test account                                 |
| `ANON_AUTH_JWKS`                                          | Base64 data URI JWKS for the guest key pair                                                |
| `ANON_AUTH_PRIVATE_KEY`                                   | PEM RS256 private key (HTTP action signing only)                                           |

## Scheduled cleanup

`crons.ts` runs two daily jobs. Each deletes in bounded batches that reschedule themselves, and each reads only expired rows through an index range:

| Job                            | Deletes                                                              |
| ------------------------------ | -------------------------------------------------------------------- |
| `maintenance.purgeStaleGuests` | Guests whose `guestLastSeenAt` is over 30 days old, with their tasks |
| `clientErrors.purgeExpired`    | Browser error groups older than 30 days                              |

`guestLastSeenAt` is set when a guest token is minted and refreshed at most once a day. Guests created before the field existed get it on their next visit; guests who never return keep their row.

## Schema changes

`schema.ts` is a starter — extend it for your domain. Convex applies schema updates on deploy; existing production data is not rolled back when you redeploy an older `release-*` tag ([Deploy rollback limits](../docs/ci-cd.md#deploy)).

For breaking changes, use a widen → migrate → narrow rollout ([Convex schema guide](https://docs.convex.dev/database/schemas)). After `bun run setup`, the **convex-migration-helper** agent skill (under `.agents/skills/`) documents zero-downtime patterns with `@convex-dev/migrations`.

[Convex docs](https://docs.convex.dev/) · [Better Auth + Convex](https://labs.convex.dev/better-auth)
