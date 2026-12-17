# @repo/web

SvelteKit **SPA** product app (`adapter-static`, `ssr: false`, `index.html` fallback). Convex and the Better Auth client run in the browser; Better Auth itself runs on Convex. The static shell is served from CDN. Locales load on demand via `@repo/utils/i18n`. Auth is optional until `PUBLIC_CONVEX_URL` is set (`apps/web/.env.local`); `PUBLIC_GOOGLE_CLIENT_ID` adds Google sign-in and One Tap.

## Dev

From repo root (Convex in a second terminal: `bun run dev:convex`):

```bash
bun run dev:web   # http://localhost:3000
```

Preview production build: `bun run --filter @repo/web preview` → [localhost:4000](http://localhost:4000)

## Build & test

```bash
bun run --filter @repo/web build
bun run --filter @repo/web test
bun run --filter @repo/web e2e
```

Shared packages: `@repo/ui-svelte`, `@repo/utils`, `@repo/tokens`, `@repo/config`. Routes: `src/routes/`. Env: `.env.example` → `.env.local`.

Monorepo commands and CI: [docs/development.md](../../docs/development.md).
