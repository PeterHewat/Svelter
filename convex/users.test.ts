import { convexTest } from "convex-test";
import { expect, test } from "vitest";

import { api, internal } from "./_generated/api";
import { modules } from "./_test.setup";
import { ANONYMOUS_TASK_LIMIT, SIGNED_IN_TASK_LIMIT } from "./lib/constants";
import schema from "./schema";

const anonUser = { subject: "anon_guest_test" };
const authUser = {
  subject: "auth_user_test",
  name: "Auth User",
  email: "auth@example.com",
  pictureUrl: "https://example.com/auth.png",
};

test("accountStatus reports guest limit for anonymous users", async () => {
  const t = convexTest(schema, modules).withIdentity(anonUser);

  await t.mutation(api.tasks.create, { title: "Guest task" });
  const status = await t.query(api.users.accountStatus, {});

  expect(status.isGuest).toBe(true);
  expect(status.taskCount).toBe(1);
  expect(status.taskLimit).toBe(ANONYMOUS_TASK_LIMIT);
});

test("create enforces guest task limit", async () => {
  const t = convexTest(schema, modules).withIdentity(anonUser);

  for (let i = 0; i < ANONYMOUS_TASK_LIMIT; i++) {
    await t.mutation(api.tasks.create, { title: `Task ${i + 1}` });
  }

  await expect(
    t.mutation(api.tasks.create, { title: "Over limit" }),
  ).rejects.toThrow(`Guest task limit reached (${ANONYMOUS_TASK_LIMIT})`);
});

test("mergeGuestSessionIntoAccount upgrades guest row on first sign-up", async () => {
  const t = convexTest(schema, modules);
  const asAnon = t.withIdentity(anonUser);
  const asAccount = t.withIdentity(authUser);

  await asAnon.mutation(api.tasks.create, { title: "Keep me" });
  await asAnon.mutation(api.tasks.create, { title: "Keep me too" });

  const result = await asAccount.mutation(
    api.users.mergeGuestSessionIntoAccount,
    {
      guestTokenIdentifier: anonUser.subject,
    },
  );

  expect(result.upgradedInPlace).toBe(true);
  expect(result.migratedTaskCount).toBe(2);

  const accountTasks = await asAccount.query(api.tasks.list, {});
  expect(accountTasks).toHaveLength(2);

  const users = await t.run(async (ctx) => ctx.db.query("users").collect());
  expect(users).toHaveLength(1);
  expect(users[0]?.tokenIdentifier).toBe(authUser.subject);
  expect(users[0]?.firstName).toBe("Auth");
  expect(users[0]?.lastName).toBe("User");
  expect(users[0]?.imageUrl).toBe("https://example.com/auth.png");
});

test("mergeGuestSessionIntoAccount merges into existing account for returning users", async () => {
  const t = convexTest(schema, modules);
  const asAccount = t.withIdentity(authUser);
  const asAnon = t.withIdentity(anonUser);

  await asAccount.mutation(api.users.syncCurrentUser, {});
  await asAnon.mutation(api.tasks.create, { title: "Guest task" });

  const result = await asAccount.mutation(
    api.users.mergeGuestSessionIntoAccount,
    {
      guestTokenIdentifier: anonUser.subject,
    },
  );

  expect(result.upgradedInPlace).toBe(false);
  expect(result.migratedTaskCount).toBe(1);

  const accountTasks = await asAccount.query(api.tasks.list, {});
  expect(accountTasks).toHaveLength(1);
  expect(accountTasks[0]?.title).toBe("Guest task");

  const users = await t.run(async (ctx) => ctx.db.query("users").collect());
  expect(users).toHaveLength(1);
  expect(users[0]?.tokenIdentifier).toBe(authUser.subject);
});

test("signed-in users are limited to SIGNED_IN_TASK_LIMIT tasks", async () => {
  const t = convexTest(schema, modules).withIdentity(authUser);

  for (let i = 0; i < SIGNED_IN_TASK_LIMIT; i++) {
    await t.mutation(api.tasks.create, { title: `Task ${i + 1}` });
  }

  const status = await t.query(api.users.accountStatus, {});
  expect(status.isGuest).toBe(false);
  expect(status.taskLimit).toBe(SIGNED_IN_TASK_LIMIT);
  expect(status.taskCount).toBe(SIGNED_IN_TASK_LIMIT);

  await expect(
    t.mutation(api.tasks.create, { title: "Over limit" }),
  ).rejects.toThrow(`Signed-in task limit reached (${SIGNED_IN_TASK_LIMIT})`);
});

test("syncCurrentUser seeds profile fields from JWT claims", async () => {
  const t = convexTest(schema, modules).withIdentity(authUser);

  const userId = await t.mutation(api.users.syncCurrentUser, {});
  const user = await t.run(async (ctx) => ctx.db.get(userId));

  expect(user?.tokenIdentifier).toBe(authUser.subject);
  expect(user?.firstName).toBe("Auth");
  expect(user?.lastName).toBe("User");
  expect(user?.email).toBe("auth@example.com");
  expect(user?.imageUrl).toBe("https://example.com/auth.png");
});

test("syncProfileFromAuth overwrites profile fields from Better Auth", async () => {
  const t = convexTest(schema, modules);
  await t.run(async (ctx) => {
    await ctx.db.insert("users", {
      tokenIdentifier: "auth_user_1",
      firstName: "Old",
      createdAt: 0,
      updatedAt: 0,
    });
  });

  await t.mutation(internal.users.syncProfileFromAuth, {
    tokenIdentifier: "auth_user_1",
    name: "Ada Lovelace",
    email: "ada@example.com",
    image: "https://example.com/ada.png",
  });

  const user = await t.run(async (ctx) =>
    ctx.db
      .query("users")
      .withIndex("by_token", (q) => q.eq("tokenIdentifier", "auth_user_1"))
      .unique(),
  );
  expect(user?.firstName).toBe("Ada");
  expect(user?.lastName).toBe("Lovelace");
  expect(user?.email).toBe("ada@example.com");
  expect(user?.imageUrl).toBe("https://example.com/ada.png");
});

test("deleteAccountData removes the user and their tasks", async () => {
  const t = convexTest(schema, modules);
  await t.withIdentity(authUser).mutation(api.tasks.create, { title: "Mine" });

  await t.mutation(internal.users.deleteAccountData, {
    tokenIdentifier: authUser.subject,
  });

  const counts = await t.run(async (ctx) => ({
    users: (await ctx.db.query("users").collect()).length,
    tasks: (await ctx.db.query("tasks").collect()).length,
  }));
  expect(counts).toEqual({ users: 0, tasks: 0 });
});
