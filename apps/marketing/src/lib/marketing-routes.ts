import { getDocSlugs } from "#lib/docs.ts";
import { MARKETING_LOCALES } from "#lib/i18n.ts";
import { LEGAL_PAGES, localizedPath } from "#lib/locale-path.ts";
import { getAllPosts } from "#lib/posts.ts";

/** Static route segments under `/[lang]/` (no leading slash). */
export const MARKETING_STATIC_ROUTES = [
  "",
  "blog",
  "docs",
  ...LEGAL_PAGES.map((page) => `legal/${page}` as const),
] as const;

/**
 * All prerendered marketing paths (locale prefix included, no origin).
 */
export function getMarketingPaths(): string[] {
  const postSlugs = getAllPosts().map((post) => post.slug);
  const docSlugs = getDocSlugs();

  return MARKETING_LOCALES.flatMap((locale) => [
    ...MARKETING_STATIC_ROUTES.map((route) => localizedPath(locale, route)),
    ...postSlugs.map((slug) => localizedPath(locale, `blog/${slug}`)),
    ...docSlugs.map((slug) => localizedPath(locale, `docs/${slug}`)),
  ]);
}

/**
 * Builds sitemap XML for all marketing routes.
 *
 * @param origin - Site origin (e.g. `https://example.com`)
 */
export function buildSitemapXml(origin: string): string {
  const urls = getMarketingPaths()
    .map((path) => {
      const loc = `${origin}${path}`;
      return `  <url><loc>${escapeXml(loc)}</loc></url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}
