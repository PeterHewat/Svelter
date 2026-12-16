import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

/** A relative link target found in a Markdown file. */
export type MarkdownLink = {
  /** Link target with any `#anchor` stripped. */
  path: string;
  /** 1-based line number of the link. */
  line: number;
};

/** A link whose target does not exist on disk. */
export type BrokenMarkdownLink = MarkdownLink & {
  /** Markdown file containing the link, relative to the repository root. */
  file: string;
};

const FENCE = /^\s*(?:```|~~~)/;
const INLINE_LINK = /\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
const EXTERNAL = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i;

/**
 * Extracts repo-relative link targets from Markdown, skipping fenced code.
 *
 * External schemes (`https:`, `mailto:`, …), protocol-relative URLs, and
 * anchor-only links (`#section`) are ignored — only on-disk targets remain.
 *
 * @param markdown - Markdown file contents
 * @returns Relative link targets with their line numbers
 * @example
 * extractRelativeLinks("see [x](./a.md#hash)"); // [{ path: "./a.md", line: 1 }]
 */
export function extractRelativeLinks(markdown: string): MarkdownLink[] {
  const links: MarkdownLink[] = [];
  let inFence = false;

  markdown.split("\n").forEach((text, index) => {
    if (FENCE.test(text)) {
      inFence = !inFence;
      return;
    }
    if (inFence) {
      return;
    }

    for (const match of text.matchAll(INLINE_LINK)) {
      const target = match[1]!;
      if (target.startsWith("#") || EXTERNAL.test(target)) {
        continue;
      }

      const path = decodeURI(target.split("#")[0]!);
      if (path !== "") {
        links.push({ path, line: index + 1 });
      }
    }
  });

  return links;
}

/**
 * Finds Markdown links that point at paths missing from the working tree.
 *
 * Targets resolve relative to the linking file's own directory, matching how
 * GitHub and editors follow Markdown links. Directories count as present, and
 * an extensionless link to a sibling `.md` file counts too: marketing docs link
 * to other doc pages by slug (`./configuration`).
 *
 * @param root - Repository root
 * @param files - Markdown paths relative to `root`
 * @returns Broken links in the order the files were given
 */
export function findBrokenMarkdownLinks(
  root: string,
  files: readonly string[],
): BrokenMarkdownLink[] {
  const broken: BrokenMarkdownLink[] = [];

  for (const file of files) {
    const absolute = resolve(root, file);
    let markdown: string;
    try {
      markdown = readFileSync(absolute, "utf8");
    } catch {
      continue;
    }

    const from = dirname(absolute);
    for (const link of extractRelativeLinks(markdown)) {
      const target = resolve(from, link.path);
      if (!existsSync(target) && !existsSync(`${target}.md`)) {
        broken.push({ file, ...link });
      }
    }
  }

  return broken;
}
