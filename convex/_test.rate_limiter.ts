/// <reference types="vite/client" />

import rateLimiter from "@convex-dev/rate-limiter/test";
import { convexTest } from "convex-test";

import { modules } from "./_test.setup";
import schema from "./schema";

/**
 * convex-test harness with the rateLimiter component registered, for
 * functions that call `rateLimiter.limit`.
 *
 * @returns A fresh test deployment
 */
export function createConvexTest() {
  const t = convexTest(schema, modules);
  rateLimiter.register(t);
  return t;
}
