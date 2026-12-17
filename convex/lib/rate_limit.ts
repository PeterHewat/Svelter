import { DAY, HOUR, RateLimiter } from "@convex-dev/rate-limiter";
import { components } from "../_generated/api";

/**
 * Application rate limits (Convex component, no Redis).
 *
 * - `clientErrorHour` / `clientErrorDay`: browser error reports for the whole
 *   deployment. Reports carry no identity, so the limits are global: a flood
 *   from one page cannot fill the table.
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
});
