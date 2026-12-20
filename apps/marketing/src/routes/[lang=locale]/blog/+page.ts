export { localeEntries as entries } from "#lib/i18n.ts";

import { getAllPosts } from "#lib/posts.ts";

import type { PageLoad } from "./$types";

export const load: PageLoad = () => {
  return { posts: getAllPosts() };
};
