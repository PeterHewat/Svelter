import { ConvexError, v } from "convex/values";

import { internalMutation, mutation, query } from "./_generated/server";
import { isAnonymousIdentity } from "./lib/anon_auth";
import { requireIdentity, requireUser } from "./lib/auth";
import {
  ANONYMOUS_TASK_LIMIT,
  GUEST_SEEN_REFRESH_MS,
  SIGNED_IN_TASK_LIMIT,
} from "./lib/constants";
import { deleteUserAndOwnedData } from "./model/user_deletion";
import {
  applyUserProfile,
  formatUserDisplayName,
  getOrCreateUserFromIdentity,
  getUserByToken,
  isGuestTokenIdentifier,
  isGuestUser,
  profileFromAuthUser,
  profileFromIdentity,
} from "./model/users";

/**
 * Guest vs signed-in task quota for the tasks demo UI.
 */
export const accountStatus = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    const isGuest = isGuestUser(user);

    const tasks = await ctx.db
      .query("tasks")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();

    return {
      isGuest,
      taskCount: tasks.length,
      taskLimit: isGuest ? ANONYMOUS_TASK_LIMIT : SIGNED_IN_TASK_LIMIT,
      firstName: user.firstName,
      lastName: user.lastName,
      displayName: formatUserDisplayName(user),
      email: user.email,
      imageUrl: user.imageUrl,
    };
  },
});

/**
 * Ensures a signed-in user row exists and seeds profile fields from the JWT.
 *
 * Call after sign-in when there is no guest session to merge.
 */
export const syncCurrentUser = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await requireIdentity(ctx);
    if (isAnonymousIdentity(identity)) {
      throw new ConvexError("Account required");
    }
    const user = await getOrCreateUserFromIdentity(ctx, identity);
    return user._id;
  },
});

/**
 * Merges a guest session into the signed-in account.
 *
 * First sign-up upgrades the guest row in place. Returning users merge guest
 * tasks into the existing account and delete the ephemeral guest row.
 *
 * @example
 * await client.mutation(api.users.mergeGuestSessionIntoAccount, {
 *   guestTokenIdentifier: readStoredAnonUserId(),
 * });
 */
export const mergeGuestSessionIntoAccount = mutation({
  args: {
    guestTokenIdentifier: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await requireIdentity(ctx);
    if (isAnonymousIdentity(identity)) {
      throw new ConvexError("Sign in with a full account first");
    }

    const accountSubject = identity.subject;
    if (!isGuestTokenIdentifier(args.guestTokenIdentifier)) {
      return { migratedTaskCount: 0, upgradedInPlace: false };
    }

    const guestUser = await getUserByToken(ctx, args.guestTokenIdentifier);
    if (!guestUser || !isGuestUser(guestUser)) {
      return { migratedTaskCount: 0, upgradedInPlace: false };
    }

    const profile = profileFromIdentity(identity);
    const now = Date.now();
    const guestTasks = await ctx.db
      .query("tasks")
      .withIndex("by_user", (q) => q.eq("userId", guestUser._id))
      .collect();

    const existingAccount = await getUserByToken(ctx, accountSubject);

    if (!existingAccount) {
      await ctx.db.patch(guestUser._id, {
        tokenIdentifier: accountSubject,
        updatedAt: now,
      });
      await applyUserProfile(ctx, guestUser._id, profile, "fillMissing");

      return {
        migratedTaskCount: guestTasks.length,
        upgradedInPlace: true,
      };
    }

    for (const task of guestTasks) {
      await ctx.db.patch(task._id, { userId: existingAccount._id });
    }

    await ctx.db.delete(guestUser._id);
    await applyUserProfile(ctx, existingAccount._id, profile, "fillMissing");

    return {
      migratedTaskCount: guestTasks.length,
      upgradedInPlace: false,
    };
  },
});

/**
 * Copies a Better Auth profile change (name, email, image) onto the app row.
 *
 * @internal Called from the Better Auth `user.update` hook.
 */
export const syncProfileFromAuth = internalMutation({
  args: {
    tokenIdentifier: v.string(),
    name: v.optional(v.string()),
    email: v.optional(v.string()),
    image: v.optional(v.string()),
  },
  handler: async (ctx, { tokenIdentifier, ...fields }) => {
    const user = await getUserByToken(ctx, tokenIdentifier);
    if (!user) return;
    await applyUserProfile(
      ctx,
      user._id,
      profileFromAuthUser(fields),
      "overwrite",
    );
  },
});

/**
 * Deletes the app data of an account Better Auth just deleted.
 *
 * @internal Called from the Better Auth `deleteUser.afterDelete` hook.
 */
export const deleteAccountData = internalMutation({
  args: { tokenIdentifier: v.string() },
  handler: async (ctx, { tokenIdentifier }) => {
    const user = await getUserByToken(ctx, tokenIdentifier);
    if (user) {
      await deleteUserAndOwnedData(ctx, user._id);
    }
  },
});

/**
 * Creates a guest user row before minting an anonymous JWT.
 */
export const createAnonymousUser = internalMutation({
  args: {
    tokenIdentifier: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await getUserByToken(ctx, args.tokenIdentifier);
    if (existing) {
      if (!isGuestUser(existing)) {
        throw new ConvexError("Invalid guest user");
      }
      return existing._id;
    }

    const now = Date.now();
    return await ctx.db.insert("users", {
      tokenIdentifier: args.tokenIdentifier,
      createdAt: now,
      updatedAt: now,
      guestLastSeenAt: now,
    });
  },
});

/**
 * Validates an existing guest id before refreshing its JWT.
 */
export const validateAnonymousUser = internalMutation({
  args: {
    tokenIdentifier: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await getUserByToken(ctx, args.tokenIdentifier);
    if (!user || !isGuestUser(user)) {
      throw new ConvexError("Invalid guest user");
    }
    const now = Date.now();
    if ((user.guestLastSeenAt ?? 0) < now - GUEST_SEEN_REFRESH_MS) {
      await ctx.db.patch(user._id, { guestLastSeenAt: now });
    }
    return user._id;
  },
});
