import adapter from "@sveltejs/adapter-static";
import type { Config } from "@sveltejs/kit/vite";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";

/** SvelteKit configuration shared by Vite builds, type generation, and Vitest. */
export const kitConfig: Config = {
  preprocess: vitePreprocess(),
  adapter: adapter({
    pages: "build",
    assets: "build",
    fallback: "index.html",
    strict: false,
  }),
};
