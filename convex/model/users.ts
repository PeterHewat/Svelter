import type { UserIdentity } from "convex/server";
import { ConvexError } from "convex/values";

import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";
import { isAnonymousSubject } from "../lib/anon_auth";
import { ANON_USER_ID_PREFIX } from "../lib/constants";

type UsersCtx = Pick<QueryCtx | MutationCtx, "db">;

export type UserProfile = {
  firstName?: string;
  lastName?: string;
  email?: string;
  imageUrl?: string;
};

/**
 * @param profile - User profile fields
 * @returns Full display name when first or last name is set
 */
export function formatUserDisplayName(
  profile: Pick<UserProfile, "firstName" | "lastName">,
): string | undefined {
  const parts = [profile.firstName, profile.lastName].filter(
    (part): part is string => Boolean(part?.trim()),
  );
  return parts.length > 0 ? parts.join(" ") : undefined;
}

/**
 * @param user - User document
 * @returns True when the user is a guest (anonymous JWT, `anon_…` subject)
 */
export function isGuestUser(user: Doc<"users">): boolean {
  return isAnonymousSubject(user.tokenIdentifier);
}

/**
 * Loads a user by JWT subject or returns null.
 *
 * @param ctx - Database context
 * @param tokenIdentifier - JWT `sub`
 */
export async function getUserByToken(
  ctx: UsersCtx,
  tokenIdentifier: string,
): Promise<Doc<"users"> | null> {
  return await ctx.db
    .query("users")
    .withIndex("by_token", (q) => q.eq("tokenIdentifier", tokenIdentifier))
    .unique();
}

/**
 * Extracts profile fields from a Better Auth Convex JWT.
 *
 * @param identity - Validated JWT identity
 */
export function profileFromIdentity(identity: UserIdentity): UserProfile {
  const claims = identity as UserIdentity & {
    givenName?: string;
    familyName?: string;
    given_name?: string;
    family_name?: string;
    /** Better Auth `name` claim when given/family names are absent */
    name?: string;
    email?: string;
    /** OIDC `picture` claim when present on the raw JWT */
    picture?: string;
    /** Convex maps the OIDC `picture` claim to `pictureUrl` on `getUserIdentity()` */
    pictureUrl?: string;
  };

  let firstName =
    claims.givenName?.trim() || claims.given_name?.trim() || undefined;
  let lastName =
    claims.familyName?.trim() || claims.family_name?.trim() || undefined;

  if (!firstName && !lastName) {
    ({ firstName, lastName } = splitDisplayName(claims.name));
  }

  const imageUrl =
    claims.pictureUrl?.trim() || claims.picture?.trim() || undefined;

  return {
    firstName,
    lastName,
    email: claims.email?.trim() || undefined,
    imageUrl,
  };
}

/**
 * Splits a Better Auth `name` into first and last name.
 *
 * @param name - Full display name
 * @returns First word as first name, the rest as last name
 * @example splitDisplayName("Ada King Lovelace") // { firstName: "Ada", lastName: "King Lovelace" }
 */
export function splitDisplayName(name: string | undefined): {
  firstName?: string;
  lastName?: string;
} {
  const parts = name?.trim().split(/\s+/).filter(Boolean) ?? [];
  if (parts.length === 0) return {};
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(" ") || undefined,
  };
}

/**
 * Profile fields from a Better Auth user row.
 *
 * @param user - Better Auth `name`, `email` and `image`
 */
export function profileFromAuthUser(user: {
  name?: string;
  email?: string;
  image?: string;
}): UserProfile {
  return {
    ...splitDisplayName(user.name),
    email: user.email?.trim() || undefined,
    imageUrl: user.image?.trim() || undefined,
  };
}

function resolveProfileField<T>(
  mode: "fillMissing" | "overwrite",
  incoming: T | undefined,
  existing: T | undefined,
): T | undefined {
  return mode === "overwrite" ? incoming : (incoming ?? existing);
}

/**
 * Writes profile fields on a user document.
 *
 * @param ctx - Mutation context
 * @param userId - Target user
 * @param profile - Profile fields to apply
 * @param mode - `fillMissing` keeps existing values; `overwrite` replaces from Better Auth
 */
export async function applyUserProfile(
  ctx: MutationCtx,
  userId: Id<"users">,
  profile: UserProfile,
  mode: "fillMissing" | "overwrite",
): Promise<void> {
  const user = await ctx.db.get(userId);
  if (!user) {
    return;
  }

  const now = Date.now();
  await ctx.db.patch(userId, {
    firstName: resolveProfileField(mode, profile.firstName, user.firstName),
    lastName: resolveProfileField(mode, profile.lastName, user.lastName),
    email: resolveProfileField(mode, profile.email, user.email),
    imageUrl: resolveProfileField(mode, profile.imageUrl, user.imageUrl),
    updatedAt: now,
  });
}

/**
 * Ensures a `users` row exists for the authenticated identity.
 *
 * @param ctx - Mutation context
 * @param identity - Validated JWT identity
 * @returns The user document
 */
export async function getOrCreateUserFromIdentity(
  ctx: MutationCtx,
  identity: UserIdentity,
): Promise<Doc<"users">> {
  const tokenIdentifier = identity.subject;
  const existing = await getUserByToken(ctx, tokenIdentifier);
  const profile = profileFromIdentity(identity);
  const now = Date.now();

  if (existing) {
    if (!isGuestUser(existing)) {
      await applyUserProfile(ctx, existing._id, profile, "fillMissing");
    }
    return (await ctx.db.get(existing._id)) ?? existing;
  }

  const id = await ctx.db.insert("users", {
    tokenIdentifier,
    firstName: profile.firstName,
    lastName: profile.lastName,
    email: profile.email,
    imageUrl: profile.imageUrl,
    createdAt: now,
    updatedAt: now,
  });

  const created = await ctx.db.get(id);
  if (!created) {
    throw new ConvexError("Failed to create user");
  }
  return created;
}

/**
 * Generates a new anonymous owner token identifier.
 */
export function createAnonymousUserId(): string {
  return `${ANON_USER_ID_PREFIX}${crypto.randomUUID()}`;
}

/**
 * @param tokenIdentifier - Guest token from localStorage / JWT `sub`
 * @returns True when the value looks like a guest id
 */
export function isGuestTokenIdentifier(tokenIdentifier: string): boolean {
  return isAnonymousSubject(tokenIdentifier);
}
