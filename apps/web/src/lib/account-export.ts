import { PRODUCT_NAME } from "@repo/config/product";

/**
 * Wraps the Convex `accountExport.exportData` result in a self-describing
 * document for download.
 *
 * @param data - Profile and tasks from Convex
 * @param exportedAt - Export time recorded in the file
 * @returns The document, ready for `JSON.stringify`
 * @example buildAccountExport({ profile, tasks }, new Date())
 */
export function buildAccountExport<T extends object>(
  data: T,
  exportedAt: Date,
): { format: string; version: 1; exportedAt: string } & T {
  return {
    format: "account-export",
    version: 1,
    exportedAt: exportedAt.toISOString(),
    ...data,
  };
}

/**
 * Download file name for an export.
 *
 * @param exportedAt - Export time
 * @param productName - Product name, defaults to `PRODUCT_NAME`
 * @returns e.g. `svelter-account-2026-12-17.json`
 */
export function accountExportFileName(
  exportedAt: Date,
  productName: string = PRODUCT_NAME,
): string {
  const slug =
    productName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "app";
  return `${slug}-account-${exportedAt.toISOString().slice(0, 10)}.json`;
}

/**
 * Saves a value as a pretty-printed JSON download.
 *
 * @param data - Any JSON-serializable value
 * @param fileName - Download name
 */
export function downloadJson(data: unknown, fileName: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
