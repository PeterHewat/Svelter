import { createRepoAliases, webAliasKeys } from "@repo/config/aliases";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vitest/config";
import { kitConfig } from "./kit.config.ts";

export default defineConfig({
  plugins: [sveltekit(kitConfig)],
  resolve: {
    alias: createRepoAliases([...webAliasKeys]),
  },
  test: {
    environment: "happy-dom",
    include: ["src/**/*.test.ts", "tests/helpers/**/*.test.ts"],
  },
});
