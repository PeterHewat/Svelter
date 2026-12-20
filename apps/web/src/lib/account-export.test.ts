import { describe, expect, it, vi } from "vitest";

import {
  accountExportFileName,
  buildAccountExport,
  downloadJson,
} from "./account-export";

const at = new Date("2026-12-17T10:00:00Z");

describe("buildAccountExport", () => {
  it("adds format, version and time around the data", () => {
    expect(buildAccountExport({ tasks: [] }, at)).toEqual({
      format: "account-export",
      version: 1,
      exportedAt: "2026-12-17T10:00:00.000Z",
      tasks: [],
    });
  });
});

describe("accountExportFileName", () => {
  it("slugs the product name and dates the file", () => {
    expect(accountExportFileName(at, "My App!")).toBe(
      "my-app-account-2026-12-17.json",
    );
    expect(accountExportFileName(at, "???")).toBe(
      "app-account-2026-12-17.json",
    );
  });
});

describe("downloadJson", () => {
  it("clicks a download link for a JSON blob", () => {
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});
    URL.createObjectURL = vi.fn(() => "blob:x");
    URL.revokeObjectURL = vi.fn();
    downloadJson({ a: 1 }, "f.json");
    expect(click).toHaveBeenCalledTimes(1);
    expect(URL.createObjectURL).toHaveBeenCalledWith(expect.any(Blob));
  });
});
