import type { UserIdentity } from "convex/server";
import { expect, test } from "vitest";

import type { Doc } from "../_generated/dataModel";
import {
  formatUserDisplayName,
  isGuestUser,
  profileFromAuthUser,
  profileFromIdentity,
} from "./users";

test("isGuestUser is true when tokenIdentifier uses the anon_ prefix", () => {
  expect(isGuestUser({ tokenIdentifier: "anon_guest" } as Doc<"users">)).toBe(
    true,
  );
  expect(
    isGuestUser({ tokenIdentifier: "auth_user_test" } as Doc<"users">),
  ).toBe(false);
});

test("formatUserDisplayName joins first and last name", () => {
  expect(
    formatUserDisplayName({ firstName: "Ada", lastName: "Lovelace" }),
  ).toBe("Ada Lovelace");
  expect(formatUserDisplayName({ firstName: "Ada" })).toBe("Ada");
});

test("profileFromIdentity reads givenName and familyName", () => {
  const identity = {
    tokenIdentifier: "issuer|user_1",
    subject: "user_1",
    issuer: "https://auth.example.com",
    givenName: "Ada",
    familyName: "Lovelace",
    pictureUrl: "https://example.com/avatar.png",
    email: "ada@example.com",
  } satisfies UserIdentity & { givenName: string; familyName: string };

  expect(profileFromIdentity(identity)).toEqual({
    firstName: "Ada",
    lastName: "Lovelace",
    email: "ada@example.com",
    imageUrl: "https://example.com/avatar.png",
  });
});

test("profileFromIdentity splits name claim into first and last", () => {
  const identity = {
    tokenIdentifier: "issuer|user_1",
    subject: "user_1",
    issuer: "https://auth.example.com",
    name: "Auth User",
  } satisfies UserIdentity & { name: string };

  expect(profileFromIdentity(identity)).toEqual({
    firstName: "Auth",
    lastName: "User",
    email: undefined,
    imageUrl: undefined,
  });
});

test("profileFromIdentity falls back to picture claim", () => {
  const identity = {
    tokenIdentifier: "issuer|user_1",
    subject: "user_1",
    issuer: "https://auth.example.com",
    picture: "https://example.com/fallback.png",
  } satisfies UserIdentity & { picture: string };

  expect(profileFromIdentity(identity).imageUrl).toBe(
    "https://example.com/fallback.png",
  );
});

test("profileFromAuthUser splits the Better Auth name", () => {
  expect(
    profileFromAuthUser({
      name: "Grace Brewster Hopper",
      email: "grace@example.com",
      image: "https://example.com/grace.png",
    }),
  ).toEqual({
    firstName: "Grace",
    lastName: "Brewster Hopper",
    email: "grace@example.com",
    imageUrl: "https://example.com/grace.png",
  });
  expect(profileFromAuthUser({ name: "  " })).toEqual({
    email: undefined,
    imageUrl: undefined,
  });
});
