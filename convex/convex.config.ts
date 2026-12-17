import betterAuth from "@convex-dev/better-auth/convex.config";
import rateLimiter from "@convex-dev/rate-limiter/convex.config.js";
import { defineApp } from "convex/server";

/** Installed Convex components. */
const app = defineApp();
app.use(betterAuth);
app.use(rateLimiter);

export default app;
