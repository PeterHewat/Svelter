# Authentication

- **Web app:** Better Auth client (`apps/web/src/lib/auth-client.ts`) when `PUBLIC_CONVEX_URL` is set; the auth shell loads lazily (`auth-deferred-layout.svelte`). Sign-in dialog: email + password with emailed codes, optional Google and One Tap.
- **Convex:** Better Auth runs as a component (`convex/auth.ts`); `convex/auth.config.ts` validates its JWTs and the guest JWTs. `requireIdentity` also checks that the Better Auth session is still active.
- **Guest access:** Anonymous RS256 JWTs minted by `POST /auth/anonymous` on the deployment `.convex.site` URL. Issuer `<CONVEX_SITE_URL>/anonymous` (derived in code). Env: `ANON_AUTH_JWKS`, `ANON_AUTH_PRIVATE_KEY` (set by `bun run setup`).
- **Users table:** One canonical row per person. `tokenIdentifier` is the JWT `sub` (`anon_…` for guests, Better Auth user id when signed in). Sign-in upgrades or merges guest data via `users.mergeGuestSessionIntoAccount`. Profile fields sync from the JWT on sign-in (`fillMissing`) and from a Better Auth `user.update` database hook (`overwrite`). Deleting the account deletes the user's rows (`users.deleteAccountData`).
- **Auth routes:** Better Auth serves `/api/auth/*` on the deployment `.convex.site` URL; no webhook is needed.
- **Tasks (F-01):** Handlers scope tasks by `users._id`. Guests limited to 3 tasks.
- **Shell (F-02):** Home route (`/`) renders without Convex or auth when env is missing.

## Environment (degraded mode)

| Layer       | Where                            | Required for demo                                        |
| ----------- | -------------------------------- | -------------------------------------------------------- |
| Web         | `apps/web/.env.local`            | `PUBLIC_CONVEX_URL` (`PUBLIC_GOOGLE_CLIENT_ID` optional) |
| Convex dash | `SITE_URL`, `BETTER_AUTH_SECRET` | Better Auth origin and signing secret (setup generates)  |
| Convex dash | `ANON_AUTH_*`                    | Anonymous guest JWT signing (setup generates)            |
| Convex dash | `RESEND_API_KEY`, `EMAIL_FROM`   | Emailed sign-up / reset codes (optional in local dev)    |

When Convex env is missing, the web app shows setup instructions (`BackendSetup`) instead of crashing. Setup: [getting-started.md](../../getting-started.md).
