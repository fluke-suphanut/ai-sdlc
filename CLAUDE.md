@AGENTS.md

# Repository Guidelines

## Project Structure & Module Organization

This is a Next.js 16 App Router storefront. `app/page.tsx` is the homepage, `app/design/page.tsx` renders the design system, and `app/products/wireless-headphone/` contains the product detail page. Reusable UI lives in `components/`; keep its styles beside the component. `DESIGN.md` is the source of design tokens and component specifications. Images live in `public/`, while `reference/` contains the screenshot, generated captures, browser checks, and build helpers. The root `index.html`, `style.css`, and `script.js` form the editable static homepage prototype.

## Build, Test, and Development Commands

- `npm install` installs dependencies; `npm run dev` serves the app at `http://localhost:3000`.
- `npm run lint` checks the TypeScript and JavaScript source. `npm test` runs backend, Playwright E2E, and command-hook tests. `npm run build` checks types, builds all routes, and regenerates the standalone `design.html` through `postbuild`.
- `node reference/build-standalone.mjs` regenerates the static homepage preview. `node reference/sync-next.mjs` copies the static prototype into the Next.js homepage; inspect its output before running because it rewrites `app/page.tsx` and `app/nova.css`.
- After starting the dev server, run `python reference/check-dialog.py http://localhost:3000/design` and `python reference/check-product-detail.py http://localhost:3000/products/wireless-headphone`. These checks require Windows Chrome and Python's `websocket-client` package.

## Coding Style & Naming Conventions

Use TypeScript/TSX with two-space indentation, double quotes, and semicolons, matching nearby files. Name React components in PascalCase (`QuantitySelector.tsx`), route folders in lowercase kebab case, and CSS classes with their existing `ds-`, `pd-`, or `nt-` prefix. Keep interactive state in Client Components; use Server Components for route pages and reading `DESIGN.md`. Add or update tokens and the `/design` example when introducing a reusable visual control.

## Testing Guidelines

After every change that adds, removes, or edits code, run `npm run lint`; fix issues and rerun until it exits with code 0. Before finishing any task and before every commit, run `npm run lint` and `npm test` from the project root. Both must exit with code 0; fix failures and rerun the failed checks before finishing or committing. Do not treat skipped or failing checks as a pass. The browser checks in `reference/check-*.py` exercise real controls in headless Chrome. For UI changes, also verify the affected route at desktop and mobile widths. Name new browser checks `check-<feature>.py`.

## Commit & Pull Request Guidelines

Git history contains only the initial Create Next App commit, so no established commit format exists. Use a short imperative subject describing the change. In a pull request, summarize the affected routes and components, note any `DESIGN.md` changes, include desktop and mobile screenshots for visual work, and report the lint, build, and browser-check results.

## Agent Notes

`AGENTS.md` contains a Next.js generated rule: read the relevant guide in `node_modules/next/dist/docs/` before changing code, and heed deprecations. Keep this `@AGENTS.md` reference intact. Do not put secrets in the client bundle; the product page's bag and favorites are local demo state.

## Current Application and Backend

The storefront now has real SQLite-backed catalog reads. `lib/catalog.ts` defines the four SQLite tables (`categories`, `products`, `collections`, `storefront_content`), seed data, and queries. It initializes the default `data/storefront.sqlite` on first catalog access. Set an absolute `NOVATREND_DB_PATH` to use another file; backend integration tests use this to avoid touching development data. `lib/catalog-service.ts` contains the pure product-filter rules, and `lib/api-error.ts` creates the common error shape.

`app/page.tsx` loads storefront data on the server and renders `app/HomeClient.tsx`. The `/search` UI calls `/api/products` and `/api/categories` from the browser. Generic `/products/[productId]` pages read SQLite; `/products/wireless-headphone` has a dedicated interactive page that also reads the product from SQLite. The current bag and favorite actions on the UI are local demo state. The implemented API routes are `/api/hello`, `/api/storefront`, `/api/categories`, `/api/products`, and `/api/products/[productId]`.

`public/swagger.json` is rendered at `/docs` and marks implemented versus proposed operations. Cart and favorites are still proposed backend endpoints. The schema explanation is `public/database.md`, and `/mermaid.html` renders its Mermaid ER diagram. Update those artifacts when changing an API or SQLite table. `DESIGN.md` remains the token source for `/design` and the dedicated headphone detail page.

## Current Setup and Test Workflow

- Use the project `on-board` skill at `.agents/skills/on-board/SKILL.md` (also exposed to Claude Code under `.claude/skills/on-board/`) when starting from a fresh checkout. The sequence is `npm ci`, `npm run db:seed`, then `npm run dev`. `db:seed` builds Next.js, triggers the existing catalog seed through a temporary local server, and verifies SQLite contents without resetting populated data.
- `npm run test:backend` runs Vitest unit tests for pure catalog rules and integration tests that call real Next routes against a temporary SQLite file. Results are generated at `public/testing-report.html`; the raw JSON under `test-results/` is ignored by Git.
- `npm run test:e2e` or `npx playwright test` builds through Playwright's project config and runs storefront flows on port 3106 with isolated SQLite data. The desktop project runs all E2E tests; the mobile project runs the shopping flow. Open the HTML report with `npx playwright show-report`. `npm test` runs this suite, `test:backend`, and `test:hooks`. Use `npm run lint` and `npm run build` for source checks. The `postbuild` script regenerates `design.html`.
- For seed-reset testing, set `NOVATREND_DB_PATH` to a new temporary absolute path. Remove only that test database and its SQLite sidecars after its server stops; preserve the default development database.
