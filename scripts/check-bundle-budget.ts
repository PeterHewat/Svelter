#!/usr/bin/env bun
/* eslint-disable no-console -- CLI output */
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

import {
  assertJavaScriptBudget,
  type BundleFile,
  type JsBudget,
  measureJavaScript,
} from "./lib/bundle-budget.ts";

/**
 * Gzip JavaScript budgets per app, about 10% above what the build measured
 * when they were set (2026-12-17: web 67.8 KiB initial, 144.1 KiB total with
 * the lazy Better Auth shell; marketing 6.2 KiB, all of it initial). Raise one only
 * in the PR that needs it, with a note here saying what the new bytes are for.
 */
const budgets = {
  web: { initialGzipKiB: 75, totalGzipKiB: 160 },
  marketing: { initialGzipKiB: 7, totalGzipKiB: 7 },
} satisfies Record<string, JsBudget>;
const app = Bun.argv[2];
if (!app || !Object.hasOwn(budgets, app))
  throw new Error("Usage: bun scripts/check-bundle-budget.ts <web|marketing>");
const appName = app as keyof typeof budgets;
const buildDir = resolve(import.meta.dir, "../apps", appName, "build");
const files: BundleFile[] = [];
function walk(directory: string, relative = ""): void {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = relative ? `${relative}/${entry.name}` : entry.name;
    if (entry.isDirectory()) walk(join(directory, entry.name), path);
    else if (entry.isFile() && /\.(js|html)$/.test(entry.name))
      files.push({ path, bytes: readFileSync(join(directory, entry.name)) });
  }
}
walk(buildDir);
const measured = measureJavaScript(files);
console.log(
  `${appName}: initial ${(measured.initialBytes / 1024).toFixed(1)} KiB gzip (${measured.page}); total ${(measured.totalBytes / 1024).toFixed(1)} KiB gzip`,
);
assertJavaScriptBudget(appName, measured, budgets[appName]);
