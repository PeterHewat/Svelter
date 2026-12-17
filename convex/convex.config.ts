import rateLimiter from "@convex-dev/rate-limiter/convex.config.js";
import { defineApp } from "convex/server";

/** Installed Convex components. */
const app = defineApp();
app.use(rateLimiter);

export default app;
