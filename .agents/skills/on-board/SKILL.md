---
name: on-board
description: Set up or restore the NovaTrend Next.js project for local development, including dependencies, the SQLite seed, server startup, and smoke checks. Use when asked to onboard, start the project from a fresh checkout, recreate demo data, or test project setup.
---

# On-board NovaTrend

Work from the repository root containing `package.json`. This project needs Node.js 20.9 or newer and npm. Read `README.md` for the current app routes and `AGENTS.md` before changing Next.js code.

1. Check `node --version` and `npm --version`. Run `npm ci` when dependencies are absent or after a fresh checkout. If dependencies already match `package-lock.json`, keep them.
2. Run `npm run db:seed`. This builds the app, starts a temporary local Next.js server, requests `/api/storefront`, and verifies SQLite content. The app's single source for schema and initial data is `lib/catalog.ts`; do not copy the seed into the skill. By default the database is `data/storefront.sqlite`. An absolute `NOVATREND_DB_PATH` selects another file. Existing rows are retained; the app seeds when the products table is empty.
3. Start `npm run dev` if the development server is not already running. Open `http://localhost:3000/` and check `http://localhost:3000/api/hello`, `/api/storefront`, and `/api/products?q=wireless`. Check the search page if browser access is available.
4. Report the database path, seed counts, app URL, and any failed command. Give the user `npm run dev` as the command to start it again.

For a reset rehearsal, use a new temporary absolute path in `NOVATREND_DB_PATH`, ensure that *test path* has no database file, run `npm run db:seed`, and verify the expected 6 categories and 10 products. Remove only the temporary database and its SQLite sidecar files after stopping processes that use them. Never delete the default database just to test this skill.
