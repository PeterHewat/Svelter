<script lang="ts">
  import { goto } from "$app/navigation";
  import { api } from "@convex/api";
  import { useConvexClient } from "convex-svelte";
  import { onMount } from "svelte";

  import {
    clearAnonymousTokenCache,
    clearStoredAnonUserId,
    convexAuthModeFromSession,
    readStoredAnonUserId,
    resolveAnonymousConvexToken,
  } from "#lib/anonymous-auth.ts";
  import { authClient } from "#lib/auth-client.ts";
  import { signOutOfAuth } from "#lib/auth-session.ts";
  import { isAuthEnabled } from "#lib/backend.ts";
  import { convexAuthReady } from "#lib/convex-auth-ready.svelte.ts";
  import { convexSiteUrl } from "#lib/convex-site-url.ts";
  import {
    claimOttFromLocation,
    exchangeOttForSessionWithRetry,
    type OttAuthClient,
  } from "#lib/oauth-ott-exchange.ts";
  import { useAuthSession } from "#lib/use-auth-session.svelte.ts";
  import { loadWebEnv } from "#lib/web-env.ts";

  /**
   * Points the Convex client at the right token: a Better Auth JWT when signed
   * in, otherwise an anonymous guest JWT. After sign-in, merges the guest's
   * tasks into the account. Also finishes OAuth returns (`?ott=`).
   */
  if (!isAuthEnabled()) {
    convexAuthReady.ready = true;
  } else {
    const client = useConvexClient();
    const session = useAuthSession();
    const { convexUrl } = loadWebEnv();

    let oauthReturnPending = $state(
      typeof window !== "undefined" &&
        claimOttFromLocation(new URL(window.location.href)).ott !== null,
    );
    let graduating = false;
    /** Whether Convex accepted a signed-in token in this mode. */
    let hadConfirmedSignedInJwt = false;
    let pendingToken: Promise<string | null> | null = null;

    const authMode = $derived(
      convexAuthModeFromSession({
        isPending: session.isPending,
        hasSession: Boolean(session.data?.session),
        oauthReturnPending,
      }),
    );
    const sessionId = $derived(session.data?.session?.id);

    async function fetchSignedInToken(
      forceRefreshToken: boolean,
    ): Promise<string | null> {
      if (!forceRefreshToken && pendingToken) return pendingToken;
      pendingToken = (async () => {
        // Right after an OAuth return the stored cookie can land a tick after
        // the first token request, so retry briefly before giving up.
        for (let attempt = 0; attempt < 3; attempt++) {
          if (forceRefreshToken && attempt === 0) {
            await authClient.getSession({ fetchOptions: { throw: false } });
          }
          const result = await authClient.convex.token({
            fetchOptions: { throw: false },
          });
          const token = result.data?.token;
          if (token) return token;
          await new Promise((resolve) =>
            setTimeout(resolve, 400 * (attempt + 1)),
          );
        }
        return null;
      })().finally(() => {
        pendingToken = null;
      });
      return pendingToken;
    }

    /** Creates the account's `users` row, merging a guest session into it. */
    async function syncSignedInUser(): Promise<void> {
      if (graduating) return;
      graduating = true;
      try {
        const guestTokenIdentifier = readStoredAnonUserId();
        if (guestTokenIdentifier) {
          await client.mutation(api.users.mergeGuestSessionIntoAccount, {
            guestTokenIdentifier,
          });
          clearStoredAnonUserId();
          clearAnonymousTokenCache();
        } else {
          await client.mutation(api.users.syncCurrentUser, {});
        }
      } catch {
        // Invalid or already merged guest id.
        clearStoredAnonUserId();
      } finally {
        graduating = false;
      }
    }

    onMount(() => {
      const { ott, strippedPath } = claimOttFromLocation(
        new URL(window.location.href),
      );
      if (strippedPath) {
        void goto(strippedPath, { replace: true, reset: false });
      }
      if (!ott) {
        oauthReturnPending = false;
        return;
      }
      void exchangeOttForSessionWithRetry(
        authClient as unknown as OttAuthClient,
        ott,
      ).finally(() => {
        oauthReturnPending = false;
      });
    });

    $effect(() => {
      const mode = authMode;
      void sessionId;

      convexAuthReady.ready = false;
      if (mode === "idle") return;

      let active = true;

      if (mode === "signedIn") {
        clearAnonymousTokenCache();
        client.setAuth(
          async ({ forceRefreshToken }) =>
            fetchSignedInToken(forceRefreshToken),
          (confirmed) => {
            if (!active) return;
            if (!confirmed) {
              convexAuthReady.ready = false;
              // A token Convex accepted before and now refuses: the session
              // was revoked elsewhere. Sign out so the app falls back to guest.
              if (hadConfirmedSignedInJwt) {
                hadConfirmedSignedInJwt = false;
                void signOutOfAuth();
              }
              return;
            }
            hadConfirmedSignedInJwt = true;
            // Create or merge the `users` row before pages query it.
            void syncSignedInUser().then(() => {
              if (active) convexAuthReady.ready = true;
            });
          },
        );
      } else if (convexUrl) {
        hadConfirmedSignedInJwt = false;
        const siteUrl = convexSiteUrl(convexUrl);
        client.setAuth(
          async ({ forceRefreshToken }) => {
            try {
              return await resolveAnonymousConvexToken(
                siteUrl,
                forceRefreshToken,
              );
            } catch {
              clearStoredAnonUserId();
              clearAnonymousTokenCache();
              try {
                return await resolveAnonymousConvexToken(siteUrl, true);
              } catch {
                return null;
              }
            }
          },
          (confirmed) => {
            if (!active) return;
            convexAuthReady.ready = confirmed;
          },
        );
      }

      return () => {
        active = false;
      };
    });
  }
</script>
