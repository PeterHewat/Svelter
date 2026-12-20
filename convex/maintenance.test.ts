import { afterEach, expect, test, vi } from "vitest";

import { internal } from "./_generated/api";
import { createConvexTest } from "./_test.rate_limiter";
import { GUEST_PURGE_PAGE_SIZE, GUEST_STALE_MS } from "./lib/constants";

afterEach(() => {
  vi.useRealTimers();
});

type Seed = { token: string; lastSeen?: number; tasks?: number };

async function seed(t: ReturnType<typeof createConvexTest>, users: Seed[]) {
  await t.run(async (ctx) => {
    for (const user of users) {
      const id = await ctx.db.insert("users", {
        tokenIdentifier: user.token,
        createdAt: 0,
        updatedAt: 0,
        ...(user.lastSeen === undefined
          ? {}
          : { guestLastSeenAt: user.lastSeen }),
      });
      for (let i = 0; i < (user.tasks ?? 0); i++) {
        await ctx.db.insert("tasks", {
          title: `t${i}`,
          completed: false,
          userId: id,
          createdAt: 0,
          updatedAt: 0,
        });
      }
    }
  });
}

test("purgeStaleGuests deletes idle guests and their tasks only", async () => {
  const t = createConvexTest();
  const now = Date.now();
  await seed(t, [
    { token: "anon_stale", lastSeen: now - GUEST_STALE_MS - 1000, tasks: 2 },
    { token: "anon_active", lastSeen: now - 1000, tasks: 1 },
    { token: "user_signed_in", tasks: 1 },
  ]);

  expect(await t.mutation(internal.maintenance.purgeStaleGuests, {})).toBe(1);

  const users = await t.run((ctx) => ctx.db.query("users").collect());
  expect(users.map((u) => u.tokenIdentifier).sort()).toEqual([
    "anon_active",
    "user_signed_in",
  ]);
  const tasks = await t.run((ctx) => ctx.db.query("tasks").collect());
  expect(tasks).toHaveLength(2);
});

test("purgeStaleGuests reschedules until every stale guest is gone", async () => {
  vi.useFakeTimers();
  const t = createConvexTest();
  const old = Date.now() - GUEST_STALE_MS - 1000;
  await seed(
    t,
    Array.from({ length: GUEST_PURGE_PAGE_SIZE + 3 }, (_, i) => ({
      token: `anon_${i}`,
      lastSeen: old,
      tasks: 1,
    })),
  );

  await t.mutation(internal.maintenance.purgeStaleGuests, {});
  await t.finishAllScheduledFunctions(vi.runAllTimers);

  expect(await t.run((ctx) => ctx.db.query("users").collect())).toHaveLength(0);
  expect(await t.run((ctx) => ctx.db.query("tasks").collect())).toHaveLength(0);
});

test("validateAnonymousUser refreshes guestLastSeenAt at most daily", async () => {
  vi.useFakeTimers();
  const t = createConvexTest();
  const start = Date.now();
  await t.mutation(internal.users.createAnonymousUser, {
    tokenIdentifier: "anon_refresh",
  });
  const seen = async () =>
    (await t.run((ctx) => ctx.db.query("users").first()))?.guestLastSeenAt;
  expect(await seen()).toBe(start);

  vi.setSystemTime(start + 60 * 60 * 1000);
  await t.mutation(internal.users.validateAnonymousUser, {
    tokenIdentifier: "anon_refresh",
  });
  expect(await seen()).toBe(start);

  vi.setSystemTime(start + 25 * 60 * 60 * 1000);
  await t.mutation(internal.users.validateAnonymousUser, {
    tokenIdentifier: "anon_refresh",
  });
  expect(await seen()).toBe(start + 25 * 60 * 60 * 1000);
});
