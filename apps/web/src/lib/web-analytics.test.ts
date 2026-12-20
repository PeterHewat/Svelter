import { afterEach, beforeAll, describe, expect, it } from "vitest";

import { installWebAnalytics } from "./web-analytics";

const token = "0123456789abcdef0123456789abcdef";
const beacons = () => document.head.querySelectorAll("script[data-cf-beacon]");

describe("installWebAnalytics", () => {
  beforeAll(() => {
    // happy-dom refuses to fetch the beacon; treat that as a load, not an error.
    const { happyDOM } = window as unknown as {
      happyDOM: { settings: { handleDisabledFileLoadingAsSuccess: boolean } };
    };
    happyDOM.settings.handleDisabledFileLoadingAsSuccess = true;
  });

  afterEach(() => {
    for (const script of beacons()) script.remove();
  });

  it("accepts a trailing slash on known pages", () => {
    expect(installWebAnalytics(token, "/tasks/")).toBe(true);
  });

  it("adds the beacon without SPA tracking on pages without ids", () => {
    expect(installWebAnalytics(token, "/")).toBe(true);
    const script = beacons()[0] as HTMLScriptElement;
    expect(script.src).toBe(
      "https://static.cloudflareinsights.com/beacon.min.js",
    );
    expect(JSON.parse(script.dataset.cfBeacon!)).toEqual({ token, spa: false });
  });

  it("does nothing without a valid token or on pages with ids", () => {
    expect(installWebAnalytics(undefined, "/")).toBe(false);
    expect(installWebAnalytics("short", "/")).toBe(false);
    expect(installWebAnalytics(token, "/tasks/k57abc")).toBe(false);
    expect(installWebAnalytics(token, "/some/typed/path")).toBe(false);
    expect(beacons()).toHaveLength(0);
  });
});
