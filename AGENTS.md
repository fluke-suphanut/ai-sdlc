<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Current Project Map

- The live storefront is a Next.js 16 App Router app. `app/page.tsx` reads SQLite on the server and passes data to `app/HomeClient.tsx`. `app/search/SearchClient.tsx` fetches the catalog API in the browser. `app/products/[productId]/page.tsx` reads product details from SQLite; `app/products/wireless-headphone/` is its custom detail experience.
- Implemented read routes are `GET /api/hello`, `/api/storefront`, `/api/categories`, `/api/products`, and `/api/products/[productId]`. `lib/catalog.ts` owns SQLite schema, initial data, and queries. `lib/catalog-service.ts` owns pure filter validation and SQL LIKE escaping; `lib/api-error.ts` defines the shared API error envelope.
- `public/swagger.json` is the OpenAPI contract shown at `/docs`. Cart and favorites in that contract are proposed, while the storefront and catalog reads are live. The cart and favorite controls on the current UI use local demo state. Keep the contract's implementation status aligned with actual routes.
- `public/database.md` documents the current schema as a Mermaid ER diagram, displayed at `/mermaid.html`. Update it when the SQLite schema changes. `DESIGN.md` supplies design tokens for `/design` and the custom headphone detail page.

## Setup and Data

- Use `.agents/skills/on-board/SKILL.md` for fresh setup or a seed rehearsal. From a clean checkout, run `npm ci`, `npm run db:seed`, then `npm run dev`. Node.js must satisfy the installed Next.js package requirement (currently >=20.9.0).
- The default database is `data/storefront.sqlite`; an absolute `NOVATREND_DB_PATH` selects another SQLite file. `lib/catalog.ts` also creates and seeds the database on the first catalog request. `npm run db:seed` builds the app, requests the real storefront route through a temporary server, and verifies the database. Existing rows are retained when products already exist.
- Do not delete the default SQLite file during routine tests. Backend integration tests use a temporary database and clean it up. The seed source is `lib/catalog.ts`; keep setup instructions and seed data in sync with it.

## Current Verification Commands

- `npm run lint` checks ESLint rules; `npm run build` checks types and builds routes. The `postbuild` step regenerates the standalone `design.html`.
- After every change that adds, removes, or edits code, run `npm run lint`. Fix all reported issues and rerun it until it exits with code 0.
- Before finishing any task and before every commit, run `npm run lint` and `npm test`. Both commands must exit with code 0; fix failures and rerun the failed checks before finishing or committing. Do not treat a skipped or failing check as a pass.
- `npm test` runs the backend, Playwright E2E, and command-hook test suites. Run it from the project root.
- `npm run test:backend` builds the app and runs Vitest unit tests in `tests/backend/unit/` plus HTTP-to-SQLite integration tests in `tests/backend/integration/`. It writes `test-results/backend-results.json` and the browsable `public/testing-report.html`.
- `npm run test:e2e` or `npx playwright test` uses the project config to build the app and run Playwright against port 3106 with an isolated SQLite file. The desktop project runs all E2E tests; the mobile project runs the shopping regression flow. On Windows both use Microsoft Edge; elsewhere they use Chromium. The HTML report is at `playwright-report/index.html`; open it with `npx playwright show-report`. Run the relevant checks after changing a route or UI flow.

## Agent Command Hooks

- Shell tool calls are checked before execution by Claude Code (`.claude/settings.json`), Codex (`.codex/hooks.json`), Antigravity (`.agents/hooks.json`), and OpenCode (`.opencode/plugins/command-guard.js`). The shared rule in `scripts/command-guard.cjs` blocks recursive forced deletion and force pushes.
- Run `npm run test:hooks` after changing the rule or a provider adapter. Codex requires project hook review and trust via `/hooks` before its local hook becomes active.
