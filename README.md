# Svelter

[![SvelteKit](https://img.shields.io/badge/SvelteKit-FF3E00?logo=svelte&logoColor=fff)](https://svelte.dev/docs/kit)
[![Convex](https://img.shields.io/badge/Convex-EE342F?logo=convex&logoColor=fff)](https://convex.dev/)
[![Better Auth](https://img.shields.io/badge/Better_Auth-000?logo=betterauth&logoColor=fff)](https://www.better-auth.com/)
[![Tailwind](https://img.shields.io/badge/Tailwind-06B6D4?logo=tailwindcss&logoColor=fff)](https://tailwindcss.com/)
[![Bun](https://img.shields.io/badge/Bun-000?style=flat&logo=bun&logoColor=fff)](https://bun.sh/)

[![CI](https://img.shields.io/github/actions/workflow/status/PeterHewat/Svelter/ci.yml?label=CI)](https://github.com/PeterHewat/Svelter/actions/workflows/ci.yml)
[![Staging](https://img.shields.io/github/actions/workflow/status/PeterHewat/Svelter/staging.yml?branch=main&label=Staging)](https://github.com/PeterHewat/Svelter/actions/workflows/staging.yml)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=fff)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

**Svelter** is a production-shaped **Bun monorepo template** for teams shipping a **product web app** (SvelteKit SPA), a **marketing site** (SvelteKit SSG), and a **Convex + Better Auth** backend—with shared packages, per-surface CI/CD, and agent-first conventions (`AGENTS.md`).

**Good fit:** product + marketing + realtime backend, Cloudflare Pages deploys, AI-assisted development.

## Resources

| Resource                                                 | Purpose                                                                 |
| -------------------------------------------------------- | ----------------------------------------------------------------------- |
| [docs/getting-started.md](docs/getting-started.md)       | **Start here** — interactive `setup.ts` wizard                          |
| [docs/setup-automation.md](docs/setup-automation.md)     | What setup automates vs manual; dashboard URLs                          |
| [docs/development.md](docs/development.md)               | Day-to-day commands, E2E, Convex tests                                  |
| [docs/environments.md](docs/environments.md)             | Better Auth, Convex, Cloudflare Pages, domains, GitHub `production` env |
| [docs/ci-cd.md](docs/ci-cd.md)                           | Workflows, secrets, releases, PR labels                                 |
| [docs/monorepo-structure.md](docs/monorepo-structure.md) | Layout, surfaces, env, aliases, codegen                                 |
| [AGENTS.md](AGENTS.md)                                   | Rules for coding agents                                                 |
| [docs/agent-development.md](docs/agent-development.md)   | Area rules for agents (app modes, Tailwind, i18n, E2E, shell)           |
| [CONTRIBUTING.md](CONTRIBUTING.md)                       | Branches, commits, hooks                                                |
| [convex/README.md](convex/README.md)                     | Convex folder map                                                       |
| [SECURITY.md](SECURITY.md)                               | Vulnerability reporting                                                 |
| [prompts/](prompts/)                                     | AI prompt templates (incl. security review)                             |
