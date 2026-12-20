import { expect, test } from "vitest";

import { safeRedirectPath } from "./safe-redirect";

test("keeps in-app paths", () => {
  expect(safeRedirectPath("/tasks?x=1")).toBe("/tasks?x=1");
});

test("drops off-site and empty values", () => {
  expect(safeRedirectPath("//evil.test")).toBeNull();
  expect(safeRedirectPath("/\\evil.test")).toBeNull();
  expect(safeRedirectPath("https://evil.test")).toBeNull();
  expect(safeRedirectPath("")).toBeNull();
  expect(safeRedirectPath(null)).toBeNull();
});
