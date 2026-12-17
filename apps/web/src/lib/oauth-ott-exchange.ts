/**
 * OAuth return across origins: Better Auth redirects back with `?ott=…`, a
 * one-time token the SPA exchanges for a session (Convex and the app live on
 * different origins, so no cookie arrives on its own).
 *
 * The token leaves the address bar as soon as it is claimed, so it cannot leak
 * through Referer. A copy stays in sessionStorage until the exchange gives a
 * definitive answer, so a transient failure can be retried, even after reload.
 */
import { safeSessionGet, safeSessionSet } from "@repo/utils/storage";

const OTT_PENDING_KEY = "svelter:oauth-ott-pending";

/** Server messages meaning the token cannot succeed on retry. */
const OTT_SPENT_MESSAGES = [
  "invalid token",
  "session not found",
  "session expired",
] as const;

/** Tokens this tab already settled (Better Auth burns a token on first use). */
const handled = new Set<string>();
let inFlight: string | null = null;

/** Subset of the Better Auth client the exchange uses. */
export type OttAuthClient = {
  crossDomain: {
    oneTimeToken: {
      verify: (input: { token: string }) => Promise<{
        data?: { session?: { token?: string } | null } | null;
        error?: { message?: string; code?: string } | null;
      }>;
    };
  };
  updateSession: () => void;
};

export type OttExchangeResult =
  | { status: "skipped" }
  | { status: "success" }
  | { status: "failed"; message: string; spent: boolean };

function clearPendingOtt(): void {
  if (typeof sessionStorage === "undefined") return;
  try {
    sessionStorage.removeItem(OTT_PENDING_KEY);
  } catch {
    // disabled storage
  }
}

/**
 * Same-origin path of `url` without the `ott` query parameter.
 *
 * @param url - Current page URL
 * @example stripOttParam(new URL("https://app.test/tasks?ott=abc&x=1")) // "/tasks?x=1"
 */
export function stripOttParam(url: URL): string {
  const params = new URLSearchParams(url.search);
  params.delete("ott");
  const search = params.toString();
  return `${url.pathname}${search ? `?${search}` : ""}${url.hash}`;
}

/**
 * @param message - Error message from Better Auth
 * @returns True when retrying cannot help
 */
export function isOttSpentFailure(message: string): boolean {
  const normalized = message.trim().toLowerCase();
  return OTT_SPENT_MESSAGES.some((spent) => normalized.includes(spent));
}

/**
 * Claims the token from the URL (stashing it for retry) or from a stash left
 * by an earlier attempt.
 *
 * @param url - Current page URL
 * @returns The token, and the path to `replaceState` to when the URL carried it
 */
export function claimOttFromLocation(url: URL): {
  ott: string | null;
  strippedPath: string | null;
} {
  const fromUrl = url.searchParams.get("ott")?.trim() ?? "";
  if (fromUrl) {
    safeSessionSet(OTT_PENDING_KEY, fromUrl);
    return { ott: fromUrl, strippedPath: stripOttParam(url) };
  }
  const pending = safeSessionGet(OTT_PENDING_KEY)?.trim() ?? "";
  return { ott: pending || null, strippedPath: null };
}

/**
 * Exchanges a one-time token for a Better Auth session.
 *
 * @param client - Better Auth client with the cross-domain plugin
 * @param ott - Token from {@link claimOttFromLocation}
 * @returns Outcome; a transient failure keeps the stash for a retry
 */
export async function exchangeOttForSession(
  client: OttAuthClient,
  ott: string,
): Promise<OttExchangeResult> {
  const token = ott.trim();
  if (!token || handled.has(token) || inFlight === token) {
    return { status: "skipped" };
  }
  inFlight = token;
  const settle = (result: OttExchangeResult): OttExchangeResult => {
    if (result.status !== "failed" || result.spent) {
      handled.add(token);
      clearPendingOtt();
    }
    return result;
  };
  try {
    const result = await client.crossDomain.oneTimeToken.verify({ token });
    if (result.error) {
      const message =
        result.error.message ?? result.error.code ?? "ott_verify_failed";
      return settle({
        status: "failed",
        message,
        spent: isOttSpentFailure(message),
      });
    }
    if (!result.data?.session?.token) {
      return settle({
        status: "failed",
        message: "ott_session_missing",
        spent: true,
      });
    }
    // The cross-domain plugin stored the session cookie from the response;
    // tell `useSession` to refetch.
    client.updateSession();
    return settle({ status: "success" });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return settle({
      status: "failed",
      message,
      spent: isOttSpentFailure(message),
    });
  } finally {
    inFlight = null;
  }
}

/**
 * {@link exchangeOttForSession} with linear backoff on transient failures.
 *
 * @param client - Better Auth client with the cross-domain plugin
 * @param ott - Token to exchange
 * @param options - Attempts and base delay (tests shorten them)
 */
export async function exchangeOttForSessionWithRetry(
  client: OttAuthClient,
  ott: string,
  options: { attempts?: number; delayMs?: number } = {},
): Promise<OttExchangeResult> {
  const attempts = options.attempts ?? 3;
  const delayMs = options.delayMs ?? 400;
  let last: OttExchangeResult = { status: "skipped" };
  for (let attempt = 0; attempt < attempts; attempt++) {
    last = await exchangeOttForSession(client, ott);
    if (last.status !== "failed" || last.spent) return last;
    if (attempt < attempts - 1) {
      await new Promise((resolve) =>
        setTimeout(resolve, delayMs * (attempt + 1)),
      );
    }
  }
  return last;
}

/** Test helper: forgets settled tokens and the pending stash. */
export function resetOttExchangeStateForTests(): void {
  handled.clear();
  inFlight = null;
  clearPendingOtt();
}
