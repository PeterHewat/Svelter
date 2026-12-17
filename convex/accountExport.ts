import { v } from "convex/values";
import { query } from "./_generated/server";
import { requireUser } from "./lib/auth";
import { isGuestUser } from "./model/users";

/** Tasks returned per export, at most (signed-in accounts hold far fewer). */
export const EXPORT_TASKS_MAX = 1000;

/**
 * Self-service copy of everything Convex stores for the caller (GDPR
 * Art. 15/20, Swiss nFADP): the profile and every task. The web app saves it
 * as one JSON file (`apps/web/src/lib/account-export.ts`). Internal keys
 * (`_id`s, `userId`, `tokenIdentifier`) are left out.
 *
 * When you add tables that hold user data, add them here too.
 */
export const exportData = query({
  args: {},
  returns: v.object({
    profile: v.object({
      isGuest: v.boolean(),
      email: v.optional(v.string()),
      firstName: v.optional(v.string()),
      lastName: v.optional(v.string()),
      imageUrl: v.optional(v.string()),
      createdAt: v.number(),
      updatedAt: v.number(),
    }),
    tasks: v.array(
      v.object({
        title: v.string(),
        description: v.optional(v.string()),
        completed: v.boolean(),
        createdAt: v.number(),
        updatedAt: v.number(),
      }),
    ),
  }),
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    const tasks = await ctx.db
      .query("tasks")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .take(EXPORT_TASKS_MAX);
    return {
      profile: {
        isGuest: isGuestUser(user),
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        imageUrl: user.imageUrl,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      tasks: tasks.map((task) => ({
        title: task.title,
        description: task.description,
        completed: task.completed,
        createdAt: task.createdAt,
        updatedAt: task.updatedAt,
      })),
    };
  },
});
