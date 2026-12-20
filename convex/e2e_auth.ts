import { ConvexError, v } from "convex/values";

import { components } from "./_generated/api";
import { internalMutation } from "./_generated/server";
import { isE2eProvisionerEmail } from "./lib/e2e_better_auth";
import { deleteUserAndOwnedData } from "./model/user_deletion";
import { getUserByToken } from "./model/users";

const adapterDeletePage = { numItems: 100, cursor: null } as const;

/**
 * Deletes the Playwright E2E Better Auth user and its app data.
 *
 * @internal Dev deployment only; reached through HTTP `/auth/e2e/provision`.
 */
export const resetBetterAuthUserForE2E = internalMutation({
  args: { email: v.string() },
  handler: async (ctx, { email }) => {
    if (!isE2eProvisionerEmail(email)) {
      throw new ConvexError("Invalid E2E email");
    }
    const authUser = await ctx.runQuery(components.betterAuth.adapter.findOne, {
      model: "user",
      where: [{ field: "email", operator: "eq", value: email }],
    });
    if (!authUser || typeof authUser._id !== "string") {
      return { deleted: false as const };
    }
    const authUserId = authUser._id;

    for (const model of ["session", "account"] as const) {
      await ctx.runMutation(components.betterAuth.adapter.deleteMany, {
        input: {
          model,
          where: [{ field: "userId", operator: "eq", value: authUserId }],
        },
        paginationOpts: adapterDeletePage,
      });
    }
    await ctx.runMutation(components.betterAuth.adapter.deleteOne, {
      input: {
        model: "user",
        where: [{ field: "_id", operator: "eq", value: authUserId }],
      },
    });

    const appUser = await getUserByToken(ctx, authUserId);
    if (appUser) {
      await deleteUserAndOwnedData(ctx, appUser._id);
    }
    return { deleted: true as const };
  },
});

/**
 * Marks the Playwright E2E user's email verified, so password sign-in works
 * under `requireEmailVerification` without reading an inbox.
 *
 * @internal Dev deployment only; reached through HTTP `/auth/e2e/provision`.
 */
export const markBetterAuthUserVerifiedForE2E = internalMutation({
  args: { email: v.string() },
  handler: async (ctx, { email }) => {
    if (!isE2eProvisionerEmail(email)) {
      throw new ConvexError("Invalid E2E email");
    }
    const authUser = await ctx.runQuery(components.betterAuth.adapter.findOne, {
      model: "user",
      where: [{ field: "email", operator: "eq", value: email }],
    });
    if (!authUser) {
      throw new ConvexError("E2E user not found");
    }
    if (authUser.emailVerified === true) {
      return { updated: false as const };
    }
    await ctx.runMutation(components.betterAuth.adapter.updateOne, {
      input: {
        model: "user",
        where: [{ field: "email", operator: "eq", value: email }],
        update: { emailVerified: true },
      },
    });
    return { updated: true as const };
  },
});
