import { v } from "convex/values";

import { internalMutation, query } from "./_generated/server";
import { isAnonymousIdentity } from "./lib/anon_auth";
import { requireIdentity } from "./lib/auth";
import { SECURITY_HISTORY_MAX_EVENTS } from "./lib/constants";
import {
  normalizeSecurityHistoryIp,
  normalizeSecurityHistoryUserAgent,
  selectSecurityHistoryIdsToPrune,
} from "./lib/security_history";
import schema from "./schema";

const fields = schema.tables.securityHistory.validator.fields;

/**
 * Appends a security event and prunes that account's oldest rows.
 *
 * Called from Better Auth session hooks only, never from the browser.
 */
export const recordEvent = internalMutation({
  args: {
    tokenIdentifier: v.string(),
    eventType: fields.eventType,
    authMethod: fields.authMethod,
    ipAddress: v.optional(v.string()),
    userAgent: v.optional(v.string()),
    sessionId: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const tokenIdentifier = args.tokenIdentifier.trim();
    if (!tokenIdentifier) return null;
    const createdAt = Date.now();
    await ctx.db.insert("securityHistory", {
      tokenIdentifier,
      eventType: args.eventType,
      authMethod: args.authMethod,
      createdAt,
      ipAddress: normalizeSecurityHistoryIp(args.ipAddress),
      userAgent: normalizeSecurityHistoryUserAgent(args.userAgent),
      sessionId: args.sessionId?.trim() || undefined,
    });
    // Bounded: at most the cap plus the few rows written since the last prune.
    const rows = await ctx.db
      .query("securityHistory")
      .withIndex("by_token_created", (q) =>
        q.eq("tokenIdentifier", tokenIdentifier),
      )
      .order("desc")
      .take(SECURITY_HISTORY_MAX_EVENTS + 20);
    const ids = selectSecurityHistoryIdsToPrune(
      rows.map((row) => ({ id: row._id, createdAt: row.createdAt })),
      createdAt,
    );
    for (const id of ids) await ctx.db.delete(id);
    return null;
  },
});

/**
 * Lists the caller's own security events, newest first. Guests have none.
 *
 * @returns Up to {@link SECURITY_HISTORY_MAX_EVENTS} rows
 */
export const listMine = query({
  args: {},
  returns: v.array(
    v.object({
      id: v.id("securityHistory"),
      eventType: fields.eventType,
      authMethod: fields.authMethod,
      createdAt: v.number(),
      ipAddress: v.optional(v.string()),
      userAgent: v.optional(v.string()),
    }),
  ),
  handler: async (ctx) => {
    const identity = await requireIdentity(ctx);
    if (isAnonymousIdentity(identity)) return [];
    const rows = await ctx.db
      .query("securityHistory")
      .withIndex("by_token_created", (q) =>
        q.eq("tokenIdentifier", identity.subject),
      )
      .order("desc")
      .take(SECURITY_HISTORY_MAX_EVENTS);
    return rows.map((row) => ({
      id: row._id,
      eventType: row.eventType,
      authMethod: row.authMethod,
      createdAt: row.createdAt,
      ipAddress: row.ipAddress,
      userAgent: row.userAgent,
    }));
  },
});
