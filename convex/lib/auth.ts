import type { UserIdentity } from "convex/server";
import { ConvexError } from "convex/values";

import type { Doc } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";
import { authComponent } from "../auth";
import {
  getOrCreateUserFromIdentity,
  getUserByToken,
  isGuestUser,
} from "../model/users";
import { isAnonymousIdentity } from "./anon_auth";

/** Issuer convex-test gives identities that do not set one. */
export const CONVEX_TEST_ISSUER = "https://convex.test";

/**
 * Rejects a Better Auth token whose session was signed out, revoked or expired.
 *
 * A Convex JWT stays valid until it expires, so the backing session row is
 * re-checked on each call. Guests have no Better Auth session, and convex-test
 * identities have no Better Auth component; both skip the check. A Better Auth
 * token without `sessionId` is refused.
 *
 * @param ctx - Query or mutation context
 * @param identity - Caller identity
 * @throws ConvexError when the session is gone
 */
export async function assertBetterAuthSessionActive(
  ctx: QueryCtx | MutationCtx,
  identity: UserIdentity,
): Promise<void> {
  if (isAnonymousIdentity(identity) || identity.issuer === CONVEX_TEST_ISSUER) {
    return;
  }
  const sessionId = (identity as UserIdentity & { sessionId?: unknown })
    .sessionId;
  if (typeof sessionId !== "string" || !sessionId) {
    throw new ConvexError("Not authenticated");
  }
  let authUser: unknown;
  try {
    authUser = await authComponent.safeGetAuthUser(ctx);
  } catch {
    authUser = null;
  }
  if (!authUser) {
    throw new ConvexError("Not authenticated");
  }
}

/**
 * Requires a signed-in user for queries and mutations.
 *
 * @param ctx - Convex query or mutation context
 * @returns Better Auth or anonymous identity from the validated JWT
 * @throws ConvexError when there is no authenticated user or live session
 */
export async function requireIdentity(
  ctx: QueryCtx | MutationCtx,
): Promise<UserIdentity> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) {
    throw new ConvexError("Not authenticated");
  }
  await assertBetterAuthSessionActive(ctx, identity);
  return identity;
}

/**
 * Requires authentication and returns the matching `users` row.
 *
 * On mutations, creates the user lazily when missing (first sign-in).
 *
 * @param ctx - Convex query or mutation context
 * @returns User document for the caller
 */
export async function requireUser(
  ctx: QueryCtx | MutationCtx,
): Promise<Doc<"users">> {
  const identity = await requireIdentity(ctx);

  if ("insert" in ctx.db) {
    return await getOrCreateUserFromIdentity(ctx as MutationCtx, identity);
  }

  const user = await getUserByToken(ctx, identity.subject);
  if (!user) {
    throw new ConvexError("User not found");
  }
  return user;
}

/**
 * Requires authentication and returns whether the caller is a guest.
 *
 * @param ctx - Convex query or mutation context
 */
export async function requireGuestStatus(
  ctx: QueryCtx | MutationCtx,
): Promise<{ user: Doc<"users">; isGuest: boolean }> {
  const user = await requireUser(ctx);
  return { user, isGuest: isGuestUser(user) };
}
