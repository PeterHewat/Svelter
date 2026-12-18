import type { Id } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";

/** Tasks deleted per read; accounts hold at most a few dozen. */
const TASK_DELETE_PAGE = 100;

/** Security-history rows per account are capped well below this. */
const HISTORY_DELETE_PAGE = 100;

/**
 * Deletes a `users` row, every task it owns and its security history.
 *
 * @param ctx - Mutation context
 * @param userId - App user to remove
 * @returns Number of tasks deleted
 */
export async function deleteUserAndOwnedData(
  ctx: MutationCtx,
  userId: Id<"users">,
): Promise<number> {
  let deleted = 0;
  for (;;) {
    const tasks = await ctx.db
      .query("tasks")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .take(TASK_DELETE_PAGE);
    for (const task of tasks) {
      await ctx.db.delete(task._id);
    }
    deleted += tasks.length;
    if (tasks.length < TASK_DELETE_PAGE) break;
  }
  const user = await ctx.db.get(userId);
  if (user) {
    for (;;) {
      const rows = await ctx.db
        .query("securityHistory")
        .withIndex("by_token_created", (q) =>
          q.eq("tokenIdentifier", user.tokenIdentifier),
        )
        .take(HISTORY_DELETE_PAGE);
      for (const row of rows) await ctx.db.delete(row._id);
      if (rows.length < HISTORY_DELETE_PAGE) break;
    }
    await ctx.db.delete(userId);
  }
  return deleted;
}
