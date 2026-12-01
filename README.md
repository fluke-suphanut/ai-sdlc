# NovaTrend

> A Next.js App Router storefront homepage reconstructed from a Pinterest reference, with a SQLite catalog API, for developers and AI coding agents who run, test, or extend it.

## Overview

Next.js App Router homepage reconstructed from the [Pinterest reference](https://www.pinterest.com/pin/1102537552559905204/).

The homepage reads SQLite on the server, while `/search` calls `/api/products` and `/api/categories` from the browser. Storefront and catalog reads are implemented with SQLite; cart and favorites are still proposed. Home and product-detail cart/favorite buttons still use local demo state.

## Objectives

- Rebuild the Pinterest reference design as a working Next.js homepage.
- Serve the catalog from SQLite through a documented storefront API (OpenAPI 3.0.3).
- Keep design tokens in one file (`DESIGN.md`) and show them on a design system page.
- Check every change with lint, backend tests, browser E2E tests, and command-hook tests.

## Key Features

- **Homepage** that follows the reference design. The 736 px reference layout scales to fill wider desktop screens; a separate layout keeps content readable on narrow screens.
- **Search** at `/search`, with category filters, backed by the catalog API.
- **Product pages** at `/products/<productId>` read from SQLite. http://localhost:3000/products/wireless-headphone is the product detail page assembled from `DESIGN.md` tokens, the existing Dialog, and the reusable `ProductGallery` and `QuantitySelector` components. The gallery, quantity limits, favorites, and bag confirmation are interactive. Bag and favorites state is local to this demo page.
- **API docs** at http://localhost:3000/docs: review the implemented and proposed storefront API and download its OpenAPI 3.0.3 contract.
- **Design system page** at http://localhost:3000/design. It reads the YAML tokens in the root `DESIGN.md` and renders swatches, type, spacing, shapes, component examples, search states, and a live Dialog demo at `/design#dialog`. `/design` is a component showcase without backend calls.
- **Agent command hooks** that block `rm -rf` and force pushes from AI coding agents (see [Security](#security)).

## Architecture

```text
Browser
  -> app/page.tsx (server) ---------------------> lib/catalog.ts -> SQLite
  -> app/search/SearchClient.tsx -> /api/products, /api/categories -> lib/catalog.ts -> SQLite
  -> app/products/[productId]/page.tsx (server) -> lib/catalog.ts -> SQLite
  -> app/design/page.tsx (server) -> DESIGN.md (YAML tokens)
```

- `lib/catalog.ts` owns the SQLite schema, the starter data, and the queries. It creates and seeds the database on the first catalog request.
- `lib/catalog-service.ts` validates catalog filters and escapes SQL `LIKE` patterns. It has no database code.
- `lib/api-error.ts` builds the shared API error shape: `{ error: { code, message, details? }, requestId }`.
- API routes are read-only `GET` handlers: `/api/hello`, `/api/storefront`, `/api/categories`, `/api/products`, and `/api/products/[productId]`.

## System Workflow

1. The first catalog request opens the SQLite file and creates and seeds the tables if they are empty.
2. The homepage (`app/page.tsx`) reads the storefront data on the server and passes it to `app/HomeClient.tsx`.
3. `/search` fetches `/api/products` and `/api/categories` in the browser and shows the matching products.
4. A product link opens `/products/<productId>`, which reads the product from SQLite on the server.
5. Cart and favorites buttons change local demo state only. Nothing is written to the database.

## Tech Stack

- Next.js 16 (App Router), React 19, TypeScript
- SQLite through `better-sqlite3`
- Tailwind CSS 4 (PostCSS)
- `yaml`, for reading the tokens in `DESIGN.md`
- Vitest for backend tests, Playwright for browser E2E tests, `node --test` for hook tests
- Vercel for deployment

## Quick Start

You need Node.js 20.9.0 or later (the requirement of the installed Next.js) and npm.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

For a fresh checkout, use the project [on-board skill](.agents/skills/on-board/SKILL.md), or run `npm ci`, `npm run db:seed`, then `npm run dev`. The seed command builds the app, initializes SQLite through the real storefront API, and confirms the starter data. It keeps existing database rows. Set an absolute `NOVATREND_DB_PATH` to seed another SQLite file.

## Configuration

| Variable | What it does |
|---|---|
| `NOVATREND_DB_PATH` | Absolute path of the SQLite file. The default is `data/storefront.sqlite`. The integration tests set it to a temporary file. |
| `VERCEL` | Set by Vercel. When it is `1` and `NOVATREND_DB_PATH` is not set, the app uses a SQLite file in the system temporary directory. |

The app uses `data/storefront.sqlite` by default. Set `NOVATREND_DB_PATH` to an absolute SQLite file path to use another database, as the integration tests do. Git ignores `data/*.sqlite*`.

`DESIGN.md` holds the design tokens (YAML front matter) for `/design` and the headphone product page.

## Usage

### API design

Open http://localhost:3000/docs to review the implemented and proposed storefront API and download its OpenAPI 3.0.3 contract. The raw file is available at http://localhost:3000/swagger.json and in `public/swagger.json`.

The contract covers homepage content, categories, product search and detail, anonymous cart, favorites, request and response schemas, and a shared error shape. Storefront and catalog reads are implemented with SQLite; cart and favorites are still proposed. The homepage reads SQLite on the server, while `/search` calls `/api/products` and `/api/categories` from the browser. The database is created and seeded at `data/storefront.sqlite` on first request and is ignored by Git. Home and product-detail cart/favorite buttons still use local demo state. `/design` is a component showcase without backend calls.

The current SQLite schema is documented in `public/database.md`. Open http://localhost:3000/mermaid.html to view its ER diagram and open the same source in Mermaid Live.

### Design system

Open http://localhost:3000/design for the design system page. It reads the YAML tokens in the root `DESIGN.md` and renders swatches, type, spacing, shapes, component examples, search states, and a live Dialog demo at `/design#dialog`. The reusable React Dialog is in `components/Dialog.tsx`; it takes controlled `open` and `onOpenChange` props, a title, actions, and an optional `returnFocusRef` for reliable focus return. The root `design.html` is a standalone copy with its CSS and image embedded; `npm run build` regenerates it from the current design page and `DESIGN.md`.

### Product detail

Open http://localhost:3000/products/wireless-headphone for the product detail page assembled from `DESIGN.md` tokens, the existing Dialog, and the reusable `ProductGallery` and `QuantitySelector` components. The gallery, quantity limits, favorites, and bag confirmation are interactive. Bag and favorites state is local to this demo page.

### Reference files

- `reference/pinterest-original.jpg` is the visual target.
- `reference/design-spec.md` records the layout and styling measurements.
- `reference/rendered-final.png` is the standalone prototype capture.
- `reference/next-home.png` is the Next.js homepage capture at 736 × 1307 px.
- `reference/desktop-next.png` and `reference/mobile-next.png` show the checked Next.js page at 1440 px and 390 px viewports.
- `reference/standalone.html` is a single-file prototype. Rebuild it with `node reference/build-standalone.mjs` after changing the root static files.
- `index.html`, `style.css`, and `script.js` are the original static prototype. The old `reference/sync-next.mjs` targets its mock homepage and does not include the SQLite integration.

## Project Structure

The homepage uses `app/page.tsx`, `app/HomeClient.tsx`, `app/nova.css`, and `app/nova-interactions.ts`.

```text
app/                       routes: homepage, search/, products/, design/, docs/, api/
components/                Dialog, ProductGallery, QuantitySelector and their CSS
lib/                       catalog.ts (SQLite), catalog-service.ts (filters), api-error.ts
public/                    swagger.json, database.md, mermaid.html, testing-report.html, images
scripts/                   seed-db.mjs, run-backend-tests.mjs, generate-backend-report.mjs, command-guard.cjs
tests/backend/             Vitest unit and integration tests
tests/e2e/                 Playwright tests
tests/hooks/               command-guard tests
reference/                 visual target, captures, design spec, build helpers, browser checks
DESIGN.md                  design tokens and component specs
index.html, style.css, script.js   the original static prototype
.claude/, .codex/, .agents/, .opencode/   agent hooks and skills
```

## Testing & Evaluation

Run all checks with `npm run lint` and `npm test`. The test command runs backend, browser E2E, and command-hook suites. Run both commands successfully before committing. To run only browser E2E checks, use `npm run test:e2e` or `npx playwright test`. The Playwright config builds the app, starts it on port 3106 with a separate SQLite file, and runs desktop coverage plus the main shopping flow on mobile. It uses Microsoft Edge on Windows or Chromium on other systems. View pass/fail by project in `playwright-report/index.html` or open it with `npx playwright show-report`.

Run backend unit and integration tests with `npm run test:backend`. The command builds Next.js, runs Vitest, and writes a test report to `public/testing-report.html` (served at http://localhost:3000/testing-report.html). Unit tests check catalog filter rules without a database. Integration tests call the production API over HTTP with a temporary SQLite database and verify database updates are reflected by the API. The temporary database is removed after the run. The raw Vitest JSON result is written to `test-results/backend-results.json` and ignored by Git.

Run `npm run test:hooks` to check the command-guard rule and provider payloads.

The repo has no CI configuration; you run the checks by hand.

## Deployment

### Deploy to Vercel

1. Run `npm run lint` and `npm test` from the project root.
2. Sign in with `npx vercel login` if needed, then run `npx vercel` to link the folder and create a preview deployment.
3. Check the preview homepage, `/api/storefront`, `/search`, and a product page. Run `npx vercel --prod` to deploy to the production domain.

The Vercel deployment uses a seeded SQLite file in each Function's temporary directory. This supports the read-only demo catalog, but the file is ephemeral and is not a shared or durable database. Cart and favorites remain local demo state. For persistent catalog edits, use a managed database before adding write routes. A GitHub alternative is to push the project to a repository and import it in the Vercel dashboard; connected pushes then create deployments automatically.

## Monitoring & Observability

The app has no metrics or monitoring setup. When an API route fails, it logs the error with `console.error` and returns HTTP 500 with the shared error shape and a `requestId`. Test results are in `playwright-report/index.html` and `public/testing-report.html`.

## Security

- Every API route is a read-only `GET`. The app has no login and no write routes.
- `/api/products` validates its filters and returns HTTP 400 with field details when a filter is invalid. Search terms are escaped before they go into SQL `LIKE` patterns.
- Errors return a generic message (`Something went wrong. Please try again.`) and log the details on the server only.
- Git ignores `.env*` files and the SQLite files in `data/`.

### Agent command hooks

Project hooks inspect shell commands before Claude Code (`.claude/settings.json`), Codex (`.codex/hooks.json`), and Antigravity (`.agents/hooks.json`) run them. OpenCode loads `.opencode/plugins/command-guard.js` for the same check. They block recursive forced deletion such as `rm -rf` and force pushes such as `git push -f`, `git push --force`, and `git push --force-with-lease`. The shared rule is in `scripts/command-guard.cjs`; run `npm run test:hooks` to check the rule and provider payloads. Start a new agent session after changing hook settings so the agent loads them. In Codex, review and trust the project hook with `/hooks` before expecting it to run.

These hooks cover the agents' shell tool calls. They do not change the behavior of commands typed directly into a terminal.

## Troubleshooting

| Message or symptom | Fix |
|---|---|
| `NOVATREND_DB_PATH must be an absolute path.` | Set `NOVATREND_DB_PATH` to an absolute file path, or unset it to use `data/storefront.sqlite`. |
| `Next.js did not start within 45 seconds` from `npm run db:seed` | Read the server output printed under the message, fix the build or start error, then run `npm run db:seed` again. |
| `DESIGN.md needs YAML frontmatter.` or `DESIGN.md is missing required design token groups.` | Restore the YAML front matter and its token groups at the top of `DESIGN.md`. |
| A hook does not block a command | Start a new agent session after changing hook settings. In Codex, trust the project hook with `/hooks`. |
| Catalog data is lost on Vercel | The SQLite file on Vercel is in a temporary directory and is not durable. Use a managed database for persistent data. |

## Known Limitations

- Cart and favorites are proposed in the API contract only. Their buttons use local demo state.
- The Vercel deployment uses an ephemeral SQLite file per Function. It is not a shared or durable database.
- The agent hooks do not cover commands typed directly into a terminal.
- `reference/sync-next.mjs` targets the old mock homepage and does not include the SQLite integration.

## Contributing

This is a personal project. Open an issue to report a bug or suggest a change.

## Documentation

- [AGENTS.md](AGENTS.md) and [CLAUDE.md](CLAUDE.md): project map, setup, and verification rules for AI coding agents
- [DESIGN.md](DESIGN.md): design tokens and component specs
- [public/database.md](public/database.md): the SQLite schema
- [public/swagger.json](public/swagger.json): the OpenAPI 3.0.3 contract, also shown at `/docs`
- [reference/design-spec.md](reference/design-spec.md): layout and styling measurements of the reference
- [on-board skill](.agents/skills/on-board/SKILL.md): fresh setup steps

## License & Ownership

No licence file; all rights reserved by the author.

The visual design is reconstructed from the [Pinterest reference](https://www.pinterest.com/pin/1102537552559905204/).

Maintained by fluke-suphanut.
