import { convexTest } from "convex-test";
import { expect, test } from "vitest";

import { api, internal } from "./_generated/api";
import { modules } from "./_test.setup";
import { SECURITY_HISTORY_MAX_EVENTS } from "./lib/constants";
import schema from "./schema";

const alice = { subject: "user_alice", name: "Alice", email: "a@example.com" };
const bob = { subject: "user_bob", name: "Bob", email: "b@example.com" };

test("listMine returns only the caller's events, newest first", async () => {
  const t = convexTest(schema, modules);
  await t.mutation(internal.securityHistory.recordEvent, {
    tokenIdentifier: alice.subject,
    eventType: "sign_in",
    authMethod: "password",
    userAgent: "  Firefox  ",
    ipAddress: "203.0.113.7",
    sessionId: "s1",
  });
  await t.mutation(internal.securityHistory.recordEvent, {
    tokenIdentifier: bob.subject,
    eventType: "sign_in",
    authMethod: "passkey",
  });
  await t.mutation(internal.securityHistory.recordEvent, {
    tokenIdentifier: alice.subject,
    eventType: "sign_out",
  });

  const rows = await t
    .withIdentity(alice)
    .query(api.securityHistory.listMine, {});

  expect(rows.map((row) => row.eventType)).toEqual(["sign_out", "sign_in"]);
  expect(rows[1]).toMatchObject({
    authMethod: "password",
    userAgent: "Firefox",
    ipAddress: "203.0.113.7",
  });
  expect(JSON.stringify(rows)).not.toContain("s1");
});

test("listMine requires a signed-in caller", async () => {
  const t = convexTest(schema, modules);
  await expect(t.query(api.securityHistory.listMine, {})).rejects.toThrow();
});

test("recordEvent keeps at most the newest events per account", async () => {
  const t = convexTest(schema, modules);
  for (let i = 0; i < SECURITY_HISTORY_MAX_EVENTS + 3; i += 1) {
    await t.mutation(internal.securityHistory.recordEvent, {
      tokenIdentifier: alice.subject,
      eventType: "sign_in",
    });
  }
  const count = await t.run(
    async (ctx) => (await ctx.db.query("securityHistory").collect()).length,
  );
  expect(count).toBe(SECURITY_HISTORY_MAX_EVENTS);
});

test("account export includes the history and deletion removes it", async () => {
  const t = convexTest(schema, modules);
  const asAlice = t.withIdentity(alice);
  await asAlice.mutation(api.users.syncCurrentUser, {});
  await t.mutation(internal.securityHistory.recordEvent, {
    tokenIdentifier: alice.subject,
    eventType: "sign_in",
    authMethod: "google",
  });

  const data = await asAlice.query(api.accountExport.exportData, {});
  expect(data.securityHistory).toEqual([
    expect.objectContaining({ eventType: "sign_in", authMethod: "google" }),
  ]);

  await t.mutation(internal.users.deleteAccountData, {
    tokenIdentifier: alice.subject,
  });
  const left = await t.run((ctx) => ctx.db.query("securityHistory").collect());
  expect(left).toEqual([]);
});
