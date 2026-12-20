import { expect, test, vi } from "vitest";

import {
  clearAnonymousTokenCache,
  convexAuthModeFromSession,
  resolveAnonymousConvexToken,
} from "./anonymous-auth";

test("convexAuthModeFromSession waits while the session loads", () => {
  expect(
    convexAuthModeFromSession({ isPending: true, hasSession: false }),
  ).toBe("idle");
});

test("convexAuthModeFromSession uses guest auth when signed out", () => {
  expect(
    convexAuthModeFromSession({ isPending: false, hasSession: false }),
  ).toBe("guest");
});

test("convexAuthModeFromSession signs in when a session exists", () => {
  expect(convexAuthModeFromSession({ isPending: true, hasSession: true })).toBe(
    "signedIn",
  );
});

test("convexAuthModeFromSession waits for an OAuth return", () => {
  expect(
    convexAuthModeFromSession({
      isPending: false,
      hasSession: false,
      oauthReturnPending: true,
    }),
  ).toBe("idle");
});

test("clearAnonymousTokenCache is safe to call repeatedly", () => {
  clearAnonymousTokenCache();
  clearAnonymousTokenCache();
});

test("resolveAnonymousConvexToken reuses cache on forceRefresh while still valid", async () => {
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(
      JSON.stringify({
        token: "jwt-token",
        userId: "anon_test",
        expiresIn: 3600,
      }),
    ),
  );
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("localStorage", {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {},
  });

  clearAnonymousTokenCache();
  const siteUrl = "https://example.convex.site";

  await resolveAnonymousConvexToken(siteUrl, false);
  await resolveAnonymousConvexToken(siteUrl, true);

  expect(fetchMock).toHaveBeenCalledTimes(1);

  vi.unstubAllGlobals();
});

test("requestAnonymousToken retries without stored userId after failure", async () => {
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce(new Response(null, { status: 400 }))
    .mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          token: "jwt-token",
          userId: "anon_new",
          expiresIn: 3600,
        }),
      ),
    );
  vi.stubGlobal("fetch", fetchMock);
  const removeItem = vi.fn();
  vi.stubGlobal("localStorage", {
    getItem: () => "anon_stale",
    setItem: () => {},
    removeItem,
  });

  clearAnonymousTokenCache();
  const token = await resolveAnonymousConvexToken(
    "https://example.convex.site",
    false,
  );

  expect(token).toBe("jwt-token");
  expect(fetchMock).toHaveBeenCalledTimes(2);
  expect(fetchMock.mock.calls[1]?.[1]?.body).toBe("{}");
  expect(removeItem).toHaveBeenCalled();

  vi.unstubAllGlobals();
});
