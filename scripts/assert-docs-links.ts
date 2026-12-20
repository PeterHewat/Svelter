#!/usr/bin/env bun
/* eslint-disable no-console -- CLI output */
/**
 * Exits 1 when a tracked Markdown file links to a path that does not exist.
 *
 * Only relative links are checked; external URLs and `#anchor` fragments are
 * ignored. Tracked files come from `git ls-files`, so gitignored vendor docs
 * (installed agent skills, dependency READMEs) never fail the gate.
 */
import { resolve } from "node:path";

import { findBrokenMarkdownLinks } from "./lib/markdown-links";
import { readSpawnPipe } from "./lib/spawn-io";

const root = resolve(import.meta.dir, "..");

const git = Bun.spawn(["git", "ls-files", "-z", "*.md"], {
  cwd: root,
  stdout: "pipe",
  stderr: "pipe",
});

const [stdout, stderr] = await Promise.all([
  readSpawnPipe(git.stdout),
  readSpawnPipe(git.stderr),
]);

if ((await git.exited) !== 0) {
  console.error(`\nCannot list tracked Markdown files:\n  ${stderr}\n`);
  process.exit(1);
}

const files = stdout.split("\0").filter((file) => file !== "");
const broken = findBrokenMarkdownLinks(root, files);

if (broken.length === 0) {
  process.exit(0);
}

console.error(`\nBroken Markdown links (${broken.length}):\n`);
for (const link of broken) {
  console.error(`  • ${link.file}:${link.line} → ${link.path}`);
}
console.error(
  "\nLinks resolve relative to the file that contains them.\n" +
    "From docs/spec/v2/, the repository root is ../../../ — not the file path.\n" +
    "For paths that do not exist yet, use inline code instead of a link.\n",
);
process.exit(1);
