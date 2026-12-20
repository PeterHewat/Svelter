import { cronJobs } from "convex/server";

import { internal } from "./_generated/api";

/**
 * Scheduled jobs for your deployment.
 *
 * @example
 * crons.interval("cleanup stale data", { hours: 24 }, internal.maintenance.cleanup);
 *
 * @see https://docs.convex.dev/scheduling/cron-jobs
 */
const crons = cronJobs();

crons.daily(
  "purge expired client errors",
  { hourUTC: 4, minuteUTC: 45 },
  internal.clientErrors.purgeExpired,
  {},
);

crons.daily(
  "purge stale guests",
  { hourUTC: 4, minuteUTC: 15 },
  internal.maintenance.purgeStaleGuests,
  {},
);

export default crons;
