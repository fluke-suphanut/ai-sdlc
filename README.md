# NovaTrend

![Banner: a black loop track links a rolled blueprint, red building blocks, a shield and a shopping bag](docs/banner.png)

Next.js App Router homepage reconstructed from the [Pinterest reference](https://www.pinterest.com/pin/1102537552559905204/).

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

For a fresh checkout, use the project [on-board skill](.agents/skills/on-board/SKILL.md), or run `npm ci`, `npm run db:seed`, then `npm run dev`. The seed command builds the app, initializes SQLite through the real storefront API, and confirms the starter data. It keeps existing database rows. Set an absolute `NOVATREND_DB_PATH` to seed another SQLite file.

Run all checks with `npm run lint` and `npm test`. The test command runs backend, browser E2E, and command-hook suites. Run both commands successfully before committing. To run only browser E2E checks, use `npm run test:e2e` or `npx playwright test`. The Playwright config builds the app, starts it on port 3106 with a separate SQLite file, and runs desktop coverage plus the main shopping flow on mobile. It uses Microsoft Edge on Windows or Chromium on other systems. View pass/fail by project in `playwright-report/index.html` or open it with `npx playwright show-report`.

Run backend unit and integration tests with `npm run test:backend`. The command builds Next.js, runs Vitest, and writes a test report to `public/testing-report.html` (served at http://localhost:3000/testing-report.html). Unit tests check catalog filter rules without a database. Integration tests call the production API over HTTP with a temporary SQLite database and verify database updates are reflected by the API. The temporary database is removed after the run. The raw Vitest JSON result is written to `test-results/backend-results.json` and ignored by Git.

The app uses `data/storefront.sqlite` by default. Set `NOVATREND_DB_PATH` to an absolute SQLite file path to use another database, as the integration tests do.

## Deploy to Vercel

1. Run `npm run lint` and `npm test` from the project root.
2. Sign in with `npx vercel login` if needed, then run `npx vercel` to link the folder and create a preview deployment.
3. Check the preview homepage, `/api/storefront`, `/search`, and a product page. Run `npx vercel --prod` to deploy to the production domain.

The Vercel deployment uses a seeded SQLite file in each Function's temporary directory. This supports the read-only demo catalog, but the file is ephemeral and is not a shared or durable database. Cart and favorites remain local demo state. For persistent catalog edits, use a managed database before adding write routes. A GitHub alternative is to push the project to a repository and import it in the Vercel dashboard; connected pushes then create deployments automatically.

## Agent command hooks

Project hooks inspect shell commands before Claude Code (`.claude/settings.json`), Codex (`.codex/hooks.json`), and Antigravity (`.agents/hooks.json`) run them. OpenCode loads `.opencode/plugins/command-guard.js` for the same check. They block recursive forced deletion such as `rm -rf` and force pushes such as `git push -f`, `git push --force`, and `git push --force-with-lease`. The shared rule is in `scripts/command-guard.cjs`; run `npm run test:hooks` to check the rule and provider payloads. Start a new agent session after changing hook settings so the agent loads them. In Codex, review and trust the project hook with `/hooks` before expecting it to run.

These hooks cover the agents' shell tool calls. They do not change the behavior of commands typed directly into a terminal.

## API design

Open http://localhost:3000/docs to review the implemented and proposed storefront API and download its OpenAPI 3.0.3 contract. The raw file is available at http://localhost:3000/swagger.json and in `public/swagger.json`.

The contract covers homepage content, categories, product search and detail, anonymous cart, favorites, request and response schemas, and a shared error shape. Storefront and catalog reads are implemented with SQLite; cart and favorites are still proposed. The homepage reads SQLite on the server, while `/search` calls `/api/products` and `/api/categories` from the browser. The database is created and seeded at `data/storefront.sqlite` on first request and is ignored by Git. Home and product-detail cart/favorite buttons still use local demo state. `/design` is a component showcase without backend calls.

The current SQLite schema is documented in `public/database.md`. Open http://localhost:3000/mermaid.html to view its ER diagram and open the same source in Mermaid Live.

Open http://localhost:3000/design for the design system page. It reads the YAML tokens in the root `DESIGN.md` and renders swatches, type, spacing, shapes, component examples, search states, and a live Dialog demo at `/design#dialog`. The reusable React Dialog is in `components/Dialog.tsx`; it takes controlled `open` and `onOpenChange` props, a title, actions, and an optional `returnFocusRef` for reliable focus return. The root `design.html` is a standalone copy with its CSS and image embedded; `npm run build` regenerates it from the current design page and `DESIGN.md`.

Open http://localhost:3000/products/wireless-headphone for the product detail page assembled from `DESIGN.md` tokens, the existing Dialog, and the reusable `ProductGallery` and `QuantitySelector` components. The gallery, quantity limits, favorites, and bag confirmation are interactive. Bag and favorites state is local to this demo page.

## Reference files

- `reference/pinterest-original.jpg` is the visual target.
- `reference/design-spec.md` records the layout and styling measurements.
- `reference/rendered-final.png` is the standalone prototype capture.
- `reference/next-home.png` is the Next.js homepage capture at 736 × 1307 px.
- `reference/desktop-next.png` and `reference/mobile-next.png` show the checked Next.js page at 1440 px and 390 px viewports.
- `reference/standalone.html` is a single-file prototype. Rebuild it with `node reference/build-standalone.mjs` after changing the root static files.
- `index.html`, `style.css`, and `script.js` are the original static prototype. The old `reference/sync-next.mjs` targets its mock homepage and does not include the SQLite integration.

The homepage uses `app/page.tsx`, `app/HomeClient.tsx`, `app/nova.css`, and `app/nova-interactions.ts`.
The 736 px reference layout scales to fill wider desktop screens; a separate layout keeps content readable on narrow screens.
