import { convexTest } from "convex-test";
import { expect, test } from "vitest";

import { api } from "./_generated/api";
import { modules } from "./_test.setup";
import schema from "./schema";

const alice = {
  subject: "user_alice",
  name: "Alice A",
  email: "a@example.com",
};
const bob = { subject: "user_bob", name: "Bob B", email: "b@example.com" };

test("exportData returns the caller's profile and tasks without internal keys", async () => {
  const t = convexTest(schema, modules);
  const asAlice = t.withIdentity(alice);
  await asAlice.mutation(api.users.syncCurrentUser, {});
  await asAlice.mutation(api.tasks.create, { title: "Alice task" });
  const asBob = t.withIdentity(bob);
  await asBob.mutation(api.users.syncCurrentUser, {});
  await asBob.mutation(api.tasks.create, { title: "Bob task" });

  const data = await asAlice.query(api.accountExport.exportData, {});

  expect(data.profile).toMatchObject({
    isGuest: false,
    email: "a@example.com",
  });
  expect(data.tasks.map((task) => task.title)).toEqual(["Alice task"]);
  const json = JSON.stringify(data);
  for (const leaked of [
    "_id",
    "userId",
    "tokenIdentifier",
    "user_alice",
    "Bob",
  ]) {
    expect(json).not.toContain(leaked);
  }
});

test("exportData requires a signed-in caller", async () => {
  const t = convexTest(schema, modules);
  await expect(t.query(api.accountExport.exportData, {})).rejects.toThrow();
});
