import { DAY, HOUR, RateLimiter } from "@convex-dev/rate-limiter";
import { ConvexError } from "convex/values";

import { components } from "../_generated/api";
import type { ActionCtx, MutationCtx } from "../_generated/server";

/**
 * Application rate limits (Convex component, no Redis).
 *
 * - `clientErrorHour` / `clientErrorDay`: browser error reports for the whole
 *   deployment. Reports carry no identity, so the limits are global: a flood
 *   from one page cannot fill the table.
 * - `authEmailRecipient`: sign-in, verification and reset codes per address,
 *   so rotating client IPs cannot flood one inbox.
 */
export const rateLimiter = new RateLimiter(components.rateLimiter, {
  clientErrorHour: { kind: "fixed window", rate: 200, period: HOUR, shards: 2 },
  clientErrorDay: {
    kind: "fixed window",
    rate: 2000,
    period: DAY,
    start: 0,
    shards: 4,
  },
  authEmailRecipient: { kind: "fixed window", rate: 5, period: HOUR },
});

/**
 * Consumes one auth email for a recipient address.
 *
 * @param ctx - Mutation or action context (Better Auth HTTP actions qualify)
 * @param email - Recipient; only its normalized form is stored as the key
 * @throws ConvexError when the address already received its hourly allowance
 */
export async function consumeAuthEmailRecipientLimit(
  ctx: MutationCtx | ActionCtx,
  email: string,
): Promise<void> {
  const key = email.trim().toLowerCase();
  if (!key) {
    throw new ConvexError("Invalid email");
  }
  const status = await rateLimiter.limit(ctx, "authEmailRecipient", { key });
  if (!status.ok) {
    throw new ConvexError({
      code: "RATE_LIMITED",
      message: "Too many emails sent to this address. Try again later.",
      retryAfterMs: status.retryAfter,
    });
  }
}
