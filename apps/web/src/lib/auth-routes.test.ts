import { describe, expect, it } from "vitest";

import {
  hasAuthLoginParam,
  needsAuthForRoute,
  urlWithoutAuthLoginParam,
} from "./auth-routes";

describe("needsAuthForRoute", () => {
  it("returns true for /tasks, /user, and /login", () => {
    expect(needsAuthForRoute("/tasks", new URLSearchParams())).toBe(true);
    expect(needsAuthForRoute("/tasks/abc", new URLSearchParams())).toBe(true);
    expect(needsAuthForRoute("/user", new URLSearchParams())).toBe(true);
    expect(needsAuthForRoute("/login", new URLSearchParams())).toBe(true);
  });

  it("returns true when auth=login is in the query string", () => {
    expect(needsAuthForRoute("/", new URLSearchParams("auth=login"))).toBe(
      true,
    );
  });

  it("returns true on an OAuth return", () => {
    expect(needsAuthForRoute("/", new URLSearchParams("ott=abc"))).toBe(true);
  });

  it("returns false for anonymous routes", () => {
    expect(needsAuthForRoute("/", new URLSearchParams())).toBe(false);
    expect(needsAuthForRoute("/about", new URLSearchParams())).toBe(false);
  });
});

describe("hasAuthLoginParam", () => {
  it("detects auth=login", () => {
    expect(hasAuthLoginParam(new URLSearchParams("auth=login"))).toBe(true);
    expect(hasAuthLoginParam(new URLSearchParams())).toBe(false);
  });
});

describe("urlWithoutAuthLoginParam", () => {
  it("removes auth=login and keeps other params", () => {
    expect(
      urlWithoutAuthLoginParam(
        new URL("http://localhost:3000/?lang=en&theme=dark&auth=login"),
      ),
    ).toBe("/?lang=en&theme=dark");
  });

  it("returns null when auth=login is absent", () => {
    expect(
      urlWithoutAuthLoginParam(new URL("http://localhost:3000/tasks")),
    ).toBeNull();
  });
});
