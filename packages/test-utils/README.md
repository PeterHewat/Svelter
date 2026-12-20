# @repo/test-utils

Shared test utilities for the Svelter monorepo.

## Exports

- `@repo/test-utils` — `mockMatchMedia` / `setupMatchMedia` for DOM tests
- `@repo/test-utils/convex-svelte-setup` — mocks for `convex-svelte` (no live deployment in unit tests)

Tests import `describe`, `vi` and friends from `"vitest"`, which `bun test` provides; there is no Vitest package. To mock Convex hooks in a workspace, add the setup module to that workspace's `bunfig.toml`:

```toml
[test]
preload = ["@repo/test-utils/convex-svelte-setup"]
```
