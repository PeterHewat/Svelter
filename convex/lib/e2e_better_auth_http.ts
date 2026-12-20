import { ConvexError } from "convex/values";

import { internal } from "../_generated/api";
import type { ActionCtx } from "../_generated/server";
import {
  E2E_PROVISION_SECRET_HEADER,
  e2eProvisionSecretMatches,
  isE2eBetterAuthProvisionAllowed,
  isE2eProvisionerEmail,
  isTrustedE2eProvisionOrigin,
} from "./e2e_better_auth";
import { corsHeadersForTrustedOrigin } from "./trusted_origins";

const ALLOW_HEADERS = `Content-Type, ${E2E_PROVISION_SECRET_HEADER}`;

function json(
  status: number,
  body: unknown,
  headers: Record<string, string>,
): Response {
  return new Response(JSON.stringify(body), { status, headers });
}

/**
 * CORS preflight for the E2E provisioning route.
 *
 * @param request - Preflight request
 */
export function e2eProvisionOptionsResponse(request: Request): Response {
  const headers = corsHeadersForTrustedOrigin(
    request.headers.get("Origin"),
    ALLOW_HEADERS,
  );
  delete headers["Content-Type"];
  return new Response(null, { status: 204, headers });
}

/**
 * Resets the Playwright E2E user, or marks its email verified.
 *
 * Body: `{ email: "e2e.test@…", markVerified?: true }`. Requires a local
 * Origin and the {@link E2E_PROVISION_SECRET_HEADER} secret.
 *
 * @param ctx - HTTP action context
 * @param request - Incoming request
 */
export async function handleE2eBetterAuthProvision(
  ctx: ActionCtx,
  request: Request,
): Promise<Response> {
  const origin = request.headers.get("Origin");
  const headers = corsHeadersForTrustedOrigin(origin, ALLOW_HEADERS);

  if (!isE2eBetterAuthProvisionAllowed()) {
    return json(404, { error: "Not found" }, headers);
  }
  if (!isTrustedE2eProvisionOrigin(origin)) {
    return json(403, { error: "Forbidden" }, headers);
  }
  if (
    !(await e2eProvisionSecretMatches(
      request.headers.get(E2E_PROVISION_SECRET_HEADER),
    ))
  ) {
    return json(401, { error: "Unauthorized" }, headers);
  }

  let body: { email?: unknown; markVerified?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return json(400, { error: "Invalid JSON body" }, headers);
  }
  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (!isE2eProvisionerEmail(email)) {
    return json(403, { error: "Invalid E2E email" }, headers);
  }

  try {
    if (body.markVerified === true) {
      await ctx.runMutation(
        internal.e2e_auth.markBetterAuthUserVerifiedForE2E,
        { email },
      );
    } else {
      await ctx.runMutation(internal.e2e_auth.resetBetterAuthUserForE2E, {
        email,
      });
    }
  } catch (error) {
    const message =
      error instanceof ConvexError
        ? String(error.data)
        : error instanceof Error
          ? error.message
          : "E2E provision failed";
    return json(500, { error: message }, headers);
  }
  return json(200, { ok: true }, headers);
}
