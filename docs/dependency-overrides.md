# Dependency overrides, held versions and ignored advisories

## Shared ranges (catalog)

External dependencies used by more than one workspace (Svelte, SvelteKit, Vite, Vitest, Tailwind, Convex, Playwright, …) are declared once in the root [package.json](../package.json) `catalog` and referenced with `catalog:` in each workspace. To move one, edit its catalog entry, run `bun install`, then `bun run verify`. Keep `workspace:*` for internal packages. See [Bun catalogs](https://bun.sh/docs/pm/catalogs).

## Overrides

Root `package.json` `overrides` force a patched transitive version when a parent still declares a vulnerable one. **There are none today:** every advisory in the tree has a fix that the parents accept.

Add an override only for a demonstrated advisory that upstream cannot yet resolve, and check that the consumer supports the replacement version. Add a row here with the affected parent, the advisory, the forced version and when to remove it; then run `bun run audit` and `bun run verify`.

| Package | Forced to | Parent | Advisory | Remove when |
| ------- | --------- | ------ | -------- | ----------- |

## Ignored advisories

`bun run audit` (also what CI runs) ignores advisories that do not reach this code and have no fix in the supported range. Remove each ignore once its reason is gone.

| Advisory                                                                 | Package               | Why it is ignored                                                                                                                                                                                   |
| ------------------------------------------------------------------------ | --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [GHSA-3r8g-jcqq-3p5j](https://github.com/advisories/GHSA-3r8g-jcqq-3p5j) | `@sveltejs/kit` `2.x` | DoS while parsing a remote functions `form`. Neither app uses remote functions (the product app is a static SPA, marketing is prerendered with no server). Fixed only in SvelteKit 3; goes with it. |

## Updating

There is no Dependabot. Once a month, update by hand in a `dependencies` PR: `bun outdated -r`, `bun update -r` (stays within the declared ranges), bump catalog entries across majors deliberately, and update the commit-pinned GitHub Actions in `.github/`.
