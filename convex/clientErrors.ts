import { v } from "convex/values";

import { internal } from "./_generated/api";
import { internalMutation, mutation } from "./_generated/server";
import {
  CLIENT_ERROR_FIELD_MAX,
  CLIENT_ERROR_MESSAGE_MAX,
  CLIENT_ERROR_RETENTION_DAYS,
  CLIENT_ERROR_STACK_MAX,
  RETENTION_BATCH,
} from "./lib/constants";
import { rateLimiter } from "./lib/rate_limit";

const DAY_MS = 24 * 60 * 60 * 1000;
const FINGERPRINT_PATTERN = /^[0-9a-f]{8,32}$/;

/**
 * UTC day key for a timestamp.
 *
 * @param at - Milliseconds since the epoch
 * @returns e.g. `2026-11-24`
 * @example utcDayKey(0) // "1970-01-01"
 */
export function utcDayKey(at: number): string {
  return new Date(at).toISOString().slice(0, 10);
}

/**
 * Records one uncaught browser error the web app already scrubbed
 * (`apps/web/src/lib/errors/client-error-report.ts`). Anyone may call it, so
 * reports with a malformed fingerprint or over the deployment-wide limits are
 * dropped silently: reporting must never fail the page.
 */
export const report = mutation({
  args: {
    fingerprint: v.string(),
    message: v.string(),
    stack: v.string(),
    route: v.string(),
    release: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    if (!FINGERPRINT_PATTERN.test(args.fingerprint)) return null;
    const hour = await rateLimiter.limit(ctx, "clientErrorHour");
    if (!hour.ok) return null;
    const day = await rateLimiter.limit(ctx, "clientErrorDay");
    if (!day.ok) return null;

    const now = Date.now();
    const dayKey = utcDayKey(now);
    const existing = await ctx.db
      .query("clientErrors")
      .withIndex("by_day_and_fingerprint", (q) =>
        q.eq("day", dayKey).eq("fingerprint", args.fingerprint),
      )
      .unique();
    if (existing) {
      await ctx.db.patch("clientErrors", existing._id, {
        count: existing.count + 1,
        lastSeenAt: now,
      });
      return null;
    }

    const seenBefore = await ctx.db
      .query("clientErrors")
      .withIndex("by_fingerprint", (q) => q.eq("fingerprint", args.fingerprint))
      .first();
    await ctx.db.insert("clientErrors", {
      day: dayKey,
      fingerprint: args.fingerprint,
      message: args.message.slice(0, CLIENT_ERROR_MESSAGE_MAX),
      stack: args.stack.slice(0, CLIENT_ERROR_STACK_MAX),
      route: args.route.slice(0, CLIENT_ERROR_FIELD_MAX),
      release: args.release.slice(0, CLIENT_ERROR_FIELD_MAX),
      count: 1,
      isNew: seenBefore === null,
      firstSeenAt: now,
      lastSeenAt: now,
    });
    return null;
  },
});

/**
 * Daily cron: deletes error groups older than
 * {@link CLIENT_ERROR_RETENTION_DAYS} days, in batches that reschedule.
 */
export const purgeExpired = internalMutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    const cutoff = utcDayKey(Date.now() - CLIENT_ERROR_RETENTION_DAYS * DAY_MS);
    const rows = await ctx.db
      .query("clientErrors")
      .withIndex("by_day_and_fingerprint", (q) => q.lt("day", cutoff))
      .take(RETENTION_BATCH);
    for (const row of rows) await ctx.db.delete("clientErrors", row._id);
    if (rows.length === RETENTION_BATCH) {
      await ctx.scheduler.runAfter(0, internal.clientErrors.purgeExpired, {});
    }
    return null;
  },
});
