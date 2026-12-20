import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

import {
  SECURITY_HISTORY_AUTH_METHODS,
  SECURITY_HISTORY_EVENT_TYPES,
} from "./lib/security_history";

/**
 * Starter schema — extend or replace tables for your domain.
 *
 * @see https://docs.convex.dev/database/schemas
 */
export default defineSchema({
  users: defineTable({
    email: v.optional(v.string()),
    firstName: v.optional(v.string()),
    lastName: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
    /** JWT `sub` — `anon_…` for guests, Better Auth user id when signed in. */
    tokenIdentifier: v.string(),
    createdAt: v.number(),
    updatedAt: v.number(),
    /**
     * Guests only: last token mint or refresh, at most a day stale. Unset on
     * signed-in users, so the guest purge index never reads them.
     */
    guestLastSeenAt: v.optional(v.number()),
  })
    .index("by_token", ["tokenIdentifier"])
    .index("by_guestLastSeenAt", ["guestLastSeenAt"]),
  tasks: defineTable({
    title: v.string(),
    completed: v.boolean(),
    userId: v.id("users"),
    description: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_completed", ["completed"]),
  /**
   * Sign-ins, sign-outs and session revocations per account, written by
   * Better Auth session hooks (`auth.ts`) and shown on the account page.
   * Capped per account and pruned on each write.
   */
  securityHistory: defineTable({
    /** Better Auth user id (the account's JWT `sub`). */
    tokenIdentifier: v.string(),
    eventType: v.union(
      ...SECURITY_HISTORY_EVENT_TYPES.map((type) => v.literal(type)),
    ),
    authMethod: v.optional(
      v.union(...SECURITY_HISTORY_AUTH_METHODS.map((m) => v.literal(m))),
    ),
    createdAt: v.number(),
    ipAddress: v.optional(v.string()),
    userAgent: v.optional(v.string()),
    sessionId: v.optional(v.string()),
  }).index("by_token_created", ["tokenIdentifier", "createdAt"]),
  /**
   * Browser errors, one document per fingerprint and UTC day with a counter.
   * The web app scrubs messages, stacks and routes before sending
   * (`apps/web/src/lib/errors/`); no user id is stored.
   */
  clientErrors: defineTable({
    /** UTC day, e.g. `2026-11-24`. */
    day: v.string(),
    fingerprint: v.string(),
    message: v.string(),
    stack: v.string(),
    route: v.string(),
    release: v.string(),
    count: v.number(),
    /** No earlier day had this fingerprint when it was first seen today. */
    isNew: v.boolean(),
    firstSeenAt: v.number(),
    lastSeenAt: v.number(),
  })
    .index("by_day_and_fingerprint", ["day", "fingerprint"])
    .index("by_fingerprint", ["fingerprint"]),
});
