import { afterEach, describe, expect, it } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  extractRelativeLinks,
  findBrokenMarkdownLinks,
} from "./markdown-links";

const dirs: string[] = [];

function makeRepo(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), "markdown-links-"));
  dirs.push(root);
  for (const [path, contents] of Object.entries(files)) {
    const absolute = join(root, path);
    mkdirSync(join(absolute, ".."), { recursive: true });
    writeFileSync(absolute, contents);
  }
  return root;
}

afterEach(() => {
  for (const dir of dirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

describe("extractRelativeLinks", () => {
  it("returns relative targets with line numbers and strips anchors", () => {
    expect(
      extractRelativeLinks("intro\nsee [x](./a.md#section) and [y](../b.md)"),
    ).toEqual([
      { path: "./a.md", line: 2 },
      { path: "../b.md", line: 2 },
    ]);
  });

  it("ignores external, protocol-relative, and anchor-only links", () => {
    const markdown = [
      "[a](https://example.com)",
      "[b](mailto:x@example.com)",
      "[c](//cdn.example.com/x.png)",
      "[d](#local-heading)",
    ].join("\n");
    expect(extractRelativeLinks(markdown)).toEqual([]);
  });

  it("skips fenced code blocks so examples cannot fail the gate", () => {
    const markdown = [
      "[real](./real.md)",
      "```md",
      "[example](./does-not-exist.md)",
      "```",
      "~~~",
      "[tilde](./also-missing.md)",
      "~~~",
    ].join("\n");
    expect(extractRelativeLinks(markdown)).toEqual([
      { path: "./real.md", line: 1 },
    ]);
  });

  it("handles link titles and percent-encoded paths", () => {
    expect(extractRelativeLinks('[a](./a.md "Title")')).toEqual([
      { path: "./a.md", line: 1 },
    ]);
    expect(extractRelativeLinks("[b](./my%20file.md)")).toEqual([
      { path: "./my file.md", line: 1 },
    ]);
  });
});

describe("findBrokenMarkdownLinks", () => {
  it("accepts links that resolve from the linking file's directory", () => {
    const root = makeRepo({
      "docs/spec/v2/a.md": "[root](../../../package.json) [sib](./b.md)",
      "docs/spec/v2/b.md": "",
      "package.json": "{}",
    });
    expect(findBrokenMarkdownLinks(root, ["docs/spec/v2/a.md"])).toEqual([]);
  });

  it("reports paths that are relative to the repository root, not the file", () => {
    const root = makeRepo({
      "docs/spec/v2/a.md": "[bad](package.json)",
      "package.json": "{}",
    });
    expect(findBrokenMarkdownLinks(root, ["docs/spec/v2/a.md"])).toEqual([
      { file: "docs/spec/v2/a.md", path: "package.json", line: 1 },
    ]);
  });

  it("treats directories as valid targets", () => {
    const root = makeRepo({
      "README.md": "[pkg](./packages/bench)",
      "packages/bench/package.json": "{}",
    });
    expect(findBrokenMarkdownLinks(root, ["README.md"])).toEqual([]);
  });

  it("accepts extensionless links to a sibling Markdown page", () => {
    const root = makeRepo({
      "docs/deployment.md": "See [Configuration](./configuration).",
      "docs/configuration.md": "# Configuration",
    });
    expect(findBrokenMarkdownLinks(root, ["docs/deployment.md"])).toEqual([]);
  });

  it("skips files it cannot read instead of throwing", () => {
    const root = makeRepo({ "README.md": "" });
    expect(findBrokenMarkdownLinks(root, ["missing.md"])).toEqual([]);
  });
});
