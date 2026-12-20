import { afterEach, expect, test, vi } from "vitest";

import { api, internal } from "./_generated/api";
import { createConvexTest } from "./_test.rate_limiter";
import { utcDayKey } from "./clientErrors";
import { CLIENT_ERROR_RETENTION_DAYS, RETENTION_BATCH } from "./lib/constants";

const DAY_MS = 24 * 60 * 60 * 1000;

const sample = {
  fingerprint: "0123abcd0123abcd",
  message: "TypeError: x is not a function",
  stack: "at run (/_app/immutable/chunks/a.js:1:2)",
  route: "/tasks",
  release: "abc123",
};

afterEach(() => {
  vi.useRealTimers();
});

test("report groups one fingerprint per day with a counter", async () => {
  const t = createConvexTest();
  await t.mutation(api.clientErrors.report, sample);
  await t.mutation(api.clientErrors.report, sample);

  const rows = await t.run((ctx) => ctx.db.query("clientErrors").collect());
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({ count: 2, isNew: true, route: "/tasks" });
});

test("report marks a fingerprint seen on an earlier day as not new", async () => {
  const t = createConvexTest();
  await t.run((ctx) =>
    ctx.db.insert("clientErrors", {
      ...sample,
      day: "2000-01-01",
      count: 1,
      isNew: true,
      firstSeenAt: 0,
      lastSeenAt: 0,
    }),
  );
  await t.mutation(api.clientErrors.report, sample);

  const today = await t.run((ctx) =>
    ctx.db
      .query("clientErrors")
      .withIndex("by_day_and_fingerprint", (q) =>
        q.eq("day", utcDayKey(Date.now())),
      )
      .collect(),
  );
  expect(today).toHaveLength(1);
  expect(today[0]?.isNew).toBe(false);
});

test("report drops malformed fingerprints and truncates long fields", async () => {
  const t = createConvexTest();
  await t.mutation(api.clientErrors.report, { ...sample, fingerprint: "nope" });
  await t.mutation(api.clientErrors.report, {
    ...sample,
    message: "x".repeat(5000),
  });

  const rows = await t.run((ctx) => ctx.db.query("clientErrors").collect());
  expect(rows).toHaveLength(1);
  expect(rows[0]?.message).toHaveLength(300);
});

test("report stops storing once the hourly limit is used up", async () => {
  const t = createConvexTest();
  for (let i = 0; i < 205; i++) {
    await t.mutation(api.clientErrors.report, sample);
  }
  const rows = await t.run((ctx) => ctx.db.query("clientErrors").collect());
  expect(rows[0]?.count).toBeLessThanOrEqual(200);
  expect(rows[0]?.count).toBeGreaterThan(0);
});

test("purgeExpired deletes rows past retention in rescheduled batches", async () => {
  vi.useFakeTimers();
  const t = createConvexTest();
  const old = utcDayKey(
    Date.now() - (CLIENT_ERROR_RETENTION_DAYS + 1) * DAY_MS,
  );
  await t.run(async (ctx) => {
    for (let i = 0; i < RETENTION_BATCH + 5; i++) {
      await ctx.db.insert("clientErrors", {
        ...sample,
        fingerprint: `0123abcd${i.toString(16).padStart(8, "0")}`,
        day: old,
        count: 1,
        isNew: true,
        firstSeenAt: 0,
        lastSeenAt: 0,
      });
    }
  });
  await t.mutation(api.clientErrors.report, sample);

  await t.mutation(internal.clientErrors.purgeExpired, {});
  await t.finishAllScheduledFunctions(vi.runAllTimers);

  const rows = await t.run((ctx) => ctx.db.query("clientErrors").collect());
  expect(rows).toHaveLength(1);
  expect(rows[0]?.day).toBe(utcDayKey(Date.now()));
});
