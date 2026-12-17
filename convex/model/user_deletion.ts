import type { Id } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";

/** Tasks deleted per read; accounts hold at most a few dozen. */
const TASK_DELETE_PAGE = 100;

/**
 * Deletes a `users` row and every task it owns.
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
  if (await ctx.db.get(userId)) {
    await ctx.db.delete(userId);
  }
  return deleted;
}
