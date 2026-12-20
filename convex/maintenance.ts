import { v } from "convex/values";

import { internal } from "./_generated/api";
import { internalMutation } from "./_generated/server";
import { GUEST_PURGE_PAGE_SIZE, GUEST_STALE_MS } from "./lib/constants";
import { isGuestUser } from "./model/users";

/**
 * Daily cron: deletes guests whose `guestLastSeenAt` is older than
 * {@link GUEST_STALE_MS}, with their tasks, {@link GUEST_PURGE_PAGE_SIZE} at a
 * time, rescheduling itself until none are left. The index range reads only
 * expired guests: active guests and signed-in users (no `guestLastSeenAt`)
 * are never read.
 *
 * @returns Guests deleted in this run
 */
export const purgeStaleGuests = internalMutation({
  args: {},
  returns: v.number(),
  handler: async (ctx) => {
    const cutoff = Date.now() - GUEST_STALE_MS;
    const stale = await ctx.db
      .query("users")
      .withIndex("by_guestLastSeenAt", (q) =>
        q.gt("guestLastSeenAt", 0).lt("guestLastSeenAt", cutoff),
      )
      .take(GUEST_PURGE_PAGE_SIZE);
    let deleted = 0;
    for (const user of stale) {
      // Only guests carry the field; clear a stray one so the range shrinks.
      if (!isGuestUser(user)) {
        await ctx.db.patch(user._id, { guestLastSeenAt: undefined });
        continue;
      }
      // Guests may own at most ANONYMOUS_TASK_LIMIT tasks; the bound is a safety net.
      const tasks = await ctx.db
        .query("tasks")
        .withIndex("by_user", (q) => q.eq("userId", user._id))
        .take(100);
      for (const task of tasks) await ctx.db.delete(task._id);
      await ctx.db.delete(user._id);
      deleted++;
    }
    if (stale.length === GUEST_PURGE_PAGE_SIZE) {
      await ctx.scheduler.runAfter(
        0,
        internal.maintenance.purgeStaleGuests,
        {},
      );
    }
    return deleted;
  },
});
