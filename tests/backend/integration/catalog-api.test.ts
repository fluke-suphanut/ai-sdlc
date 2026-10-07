import Database from "better-sqlite3";
import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import { existsSync, mkdtempSync, realpathSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { basename, join, sep } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

let server: ChildProcessWithoutNullStreams;
let baseUrl: string;
let testDirectory: string;
let dbPath: string;
let serverOutput = "";

function availablePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const listener = createServer();
    listener.once("error", reject);
    listener.listen(0, "127.0.0.1", () => {
      const address = listener.address();
      if (!address || typeof address === "string") return reject(new Error("Unable to reserve a port"));
      listener.close(() => resolve(address.port));
    });
  });
}

async function getJson(path: string): Promise<{ status: number; body: any }> {
  const response = await fetch(`${baseUrl}${path}`);
  return { status: response.status, body: await response.json() };
}

beforeAll(async () => {
  testDirectory = mkdtempSync(join(tmpdir(), "novatrend-api-"));
  dbPath = join(testDirectory, "storefront.sqlite");
  const port = await availablePort();
  baseUrl = `http://127.0.0.1:${port}`;
  server = spawn(process.execPath, [join(process.cwd(), "node_modules", "next", "dist", "bin", "next"), "start", "--port", String(port)], {
    cwd: process.cwd(),
    env: { ...process.env, NODE_ENV: "production", NOVATREND_DB_PATH: dbPath },
    stdio: "pipe",
  });
  server.stdout.on("data", (chunk: Buffer) => { serverOutput += chunk.toString(); });
  server.stderr.on("data", (chunk: Buffer) => { serverOutput += chunk.toString(); });

  const deadline = Date.now() + 45_000;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) throw new Error(`Next server exited during startup:\n${serverOutput}`);
    try {
      const response = await fetch(`${baseUrl}/api/hello`, { signal: AbortSignal.timeout(1000) });
      if (response.ok) return;
    } catch { /* Wait until Next is listening. */ }
    await delay(200);
  }
  throw new Error(`Next server did not start:\n${serverOutput}`);
}, 60_000);

afterAll(async () => {
  if (server && server.exitCode === null) {
    const stopped = new Promise<void>((resolve) => server.once("exit", () => resolve()));
    server.kill();
    await Promise.race([stopped, delay(5000)]);
  }
  if (testDirectory && existsSync(testDirectory)) {
    const resolved = realpathSync(testDirectory);
    const tempRoot = realpathSync(tmpdir());
    if (!resolved.startsWith(`${tempRoot}${sep}`) || !basename(resolved).startsWith("novatrend-api-")) {
      throw new Error(`Refusing to remove an unexpected test directory: ${resolved}`);
    }
    rmSync(resolved, { recursive: true, force: true });
  }
});

describe("catalog API with a dedicated SQLite database", () => {
  it("serves the storefront and seeds relational tables in the test database", async () => {
    const { status, body } = await getJson("/api/storefront");
    expect(status).toBe(200);
    expect(body.hero.title).toBe("Discover Products You'll Love");
    expect(body.categories).toHaveLength(6);
    expect(body.newArrivals).toHaveLength(6);
    expect(body.bestSellers).toHaveLength(3);
    expect(existsSync(dbPath)).toBe(true);

    const db = new Database(dbPath, { readonly: true });
    try {
      expect((db.prepare("SELECT COUNT(*) AS total FROM products").get() as { total: number }).total).toBe(10);
      expect((db.prepare("SELECT COUNT(*) AS total FROM collections").get() as { total: number }).total).toBeGreaterThan(0);
      expect(db.pragma("foreign_key_check")).toEqual([]);
    } finally { db.close(); }
  });

  it("lists categories from SQLite", async () => {
    const { status, body } = await getJson("/api/categories");
    expect(status).toBe(200);
    expect(body.items.map((item: { slug: string }) => item.slug)).toEqual([
      "fashion", "electronics", "beauty", "fitness", "home", "accessories",
    ]);
  });

  it("searches and combines category and collection filters", async () => {
    const searched = await getJson("/api/products?q=headphone");
    expect(searched.status).toBe(200);
    expect(searched.body.items.map((item: { id: string }) => item.id)).toEqual(["wireless-headphone", "sony-wh-1000xm5"]);
    expect(searched.body.total).toBe(2);

    const filtered = await getJson("/api/products?category=electronics&collection=sale");
    expect(filtered.status).toBe(200);
    expect(filtered.body.items.map((item: { id: string }) => item.id)).toEqual(["smart-watch-series-9"]);
  });

  it("sorts by price and paginates with consistent totals", async () => {
    const { status, body } = await getJson("/api/products?sort=price-desc&page=2&limit=3");
    expect(status).toBe(200);
    expect(body).toMatchObject({ page: 2, limit: 3, total: 10, totalPages: 4 });
    expect(body.items.map((item: { id: string }) => item.id)).toEqual([
      "aviator-sunglasses", "classic-hoodie", "essential-hoodie",
    ]);
  });

  it("treats SQL wildcard characters as literal search text", async () => {
    for (const q of ["%", "_"]) {
      const { status, body } = await getJson(`/api/products?q=${encodeURIComponent(q)}`);
      expect(status).toBe(200);
      expect(body).toMatchObject({ items: [], total: 0, totalPages: 0 });
    }
  });

  it("returns the documented validation error shape", async () => {
    const { status, body } = await getJson("/api/products?sort=bad&page=0");
    expect(status).toBe(400);
    expect(body.error).toMatchObject({ code: "INVALID_REQUEST", message: "The request is invalid." });
    expect(body.error.details.map((detail: { field: string }) => detail.field)).toEqual(["sort", "page"]);
    expect(body.requestId).toMatch(/^req_[0-9a-f-]{36}$/);
  });

  it("returns 404 for a missing product", async () => {
    const { status, body } = await getJson("/api/products/missing-product");
    expect(status).toBe(404);
    expect(body.error.code).toBe("NOT_FOUND");
    expect(body.requestId).toMatch(/^req_[0-9a-f-]{36}$/);
  });

  it("reflects a SQLite update through the product and storefront routes", async () => {
    const db = new Database(dbPath);
    try { db.prepare("UPDATE products SET price_cents = ? WHERE id = ?").run(4242, "wireless-headphone"); }
    finally { db.close(); }

    const detail = await getJson("/api/products/wireless-headphone");
    expect(detail.status).toBe(200);
    expect(detail.body.price).toEqual({ amount: 4242, currency: "USD" });

    const storefront = await getJson("/api/storefront");
    expect(storefront.status).toBe(200);
    expect(storefront.body.newArrivals.find((item: { id: string }) => item.id === "wireless-headphone").price.amount).toBe(4242);
  });

  it("disables storefront purchase controls when SQLite stock reaches zero", async () => {
    const db = new Database(dbPath);
    try { db.prepare("UPDATE products SET stock = 0 WHERE id IN (?, ?)").run("wireless-headphone", "classic-hoodie"); }
    finally { db.close(); }

    const storefront = await getJson("/api/storefront");
    expect(storefront.body.newArrivals.find((item: { id: string }) => item.id === "wireless-headphone").available).toBe(false);
    expect(storefront.body.bestSellers.find((item: { id: string }) => item.id === "classic-hoodie").available).toBe(false);

    const response = await fetch(baseUrl);
    expect(response.status).toBe(200);
    const html = await response.text();
    const arrivalCard = html.match(/<article[^>]*data-product-id="wireless-headphone"[\s\S]*?<\/article>/)?.[0];
    const sellerCard = html.match(/<article[^>]*data-product-id="classic-hoodie"[\s\S]*?<\/article>/)?.[0];
    expect(arrivalCard).toMatch(/<button[^>]*class="add-cart"[^>]*disabled/);
    expect(sellerCard).toMatch(/<button[^>]*class="quick-add"[^>]*disabled/);
    expect(sellerCard).toMatch(/<button[^>]*class="cart-mini"[^>]*disabled/);
  });
});
