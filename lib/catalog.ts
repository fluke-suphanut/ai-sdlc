import "server-only";

import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { escapeSqlLikePattern, type ProductFilters } from "./catalog-service";

export type Money = { amount: number; currency: "USD" };
export type Image = { url: string; alt: string };
export type Category = { slug: string; name: string; image: Image };
export type ProductCard = {
  id: string;
  name: string;
  category: string;
  price: Money;
  compareAtPrice?: Money;
  images: Image[];
  rating: number;
  reviewCount: number;
  badge: "new" | "sale" | "bestseller" | "none";
  available: boolean;
  shortDescription: string;
};
export type ProductDetail = ProductCard & {
  description: string;
  finish: string;
  highlights: string[];
  stock: number;
  maxPerOrder: number;
};
export type Promotion = { id: string; title: string; description: string; image: Image; target: string; endsAt?: string };
export type Storefront = {
  announcements: string[];
  hero: { eyebrow: string; title: string; description: string; image: Image; target: string };
  categories: Category[];
  newArrivals: ProductCard[];
  bestSellers: ProductCard[];
  promotions: Promotion[];
  services: { title: string; description: string; icon: string }[];
};
type ProductRow = {
  id: string;
  name: string;
  category_slug: string;
  price_cents: number;
  compare_at_cents: number | null;
  image_url: string;
  image_alt: string;
  detail_image_url: string | null;
  detail_image_alt: string | null;
  rating: number;
  review_count: number;
  badge: ProductCard["badge"];
  stock: number;
  max_per_order: number;
  short_description: string;
  description: string;
  finish: string;
  highlights_json: string;
};

type CategoryRow = { slug: string; name: string; image_url: string; image_alt: string };

const photo = "/reference/pinterest-original.jpg";
const seedCategories: [string, string, number][] = [
  ["fashion", "Fashion", 1], ["electronics", "Electronics", 2],
  ["beauty", "Beauty", 3], ["fitness", "Fitness", 4],
  ["home", "Home Decor", 5], ["accessories", "Accessories", 6],
];

type SeedProduct = {
  id: string; name: string; category: string; price: number; compareAt?: number;
  rating: number; reviews: number; badge: ProductCard["badge"]; stock: number;
  short: string; description: string; finish?: string; highlights?: string[];
  image?: string; detailImage?: string; arrivals?: number; bestSellers?: number;
};

const seedProducts: SeedProduct[] = [
  { id: "essential-hoodie", name: "Essential Hoodie", category: "fashion", price: 5999, rating: 4.8, reviews: 120, badge: "new", stock: 30, short: "An everyday layer made for comfort.", description: "A soft everyday hoodie with an easy fit.", finish: "Black", arrivals: 1 },
  { id: "air-max-270", name: "Air Max 270", category: "fashion", price: 12999, compareAt: 15999, rating: 4.8, reviews: 98, badge: "sale", stock: 18, short: "Iconic comfort meets modern style.", description: "A lightweight sneaker designed for all-day comfort.", finish: "White", arrivals: 2, bestSellers: 2 },
  { id: "wireless-headphone", name: "Wireless Headphone", category: "electronics", price: 3999, rating: 4.8, reviews: 156, badge: "new", stock: 24, short: "Everyday sound, made yours.", description: "The pair you reach for on the commute, at your desk, and everywhere in between. Soft cushions, a clean silhouette, and an easy wireless connection make listening feel effortless.", finish: "Graphite", highlights: ["Comfort, all day", "Stay in your moment", "Quietly confident"], image: "/products/wireless-headphone-main.png", detailImage: "/products/wireless-headphone-detail.png", arrivals: 3 },
  { id: "smart-watch-series-9", name: "Smart Watch Series 9", category: "electronics", price: 19999, compareAt: 22999, rating: 4.7, reviews: 87, badge: "sale", stock: 12, short: "Stay connected through every day.", description: "A smart watch for daily movement and connection.", finish: "Black", arrivals: 4 },
  { id: "stainless-steel-bottle", name: "Stainless Steel Bottle", category: "fitness", price: 2499, rating: 4.8, reviews: 76, badge: "new", stock: 50, short: "Refreshment that goes with you.", description: "A reusable bottle for every workout and commute.", finish: "Silver", arrivals: 5 },
  { id: "aviator-sunglasses", name: "Aviator Sunglasses", category: "accessories", price: 8999, compareAt: 9999, rating: 4.7, reviews: 113, badge: "sale", stock: 14, short: "A timeless everyday accessory.", description: "Classic aviator sunglasses with a lightweight frame.", finish: "Gold", arrivals: 6 },
  { id: "classic-hoodie", name: "Classic Hoodie", category: "fashion", price: 5999, rating: 4.9, reviews: 120, badge: "bestseller", stock: 35, short: "Premium quality hoodie perfect for everyday wear.", description: "A comfortable hoodie built for repeat wear.", finish: "Black", bestSellers: 1 },
  { id: "sony-wh-1000xm5", name: "Sony WH-1000XM5", category: "electronics", price: 34999, rating: 4.9, reviews: 75, badge: "bestseller", stock: 8, short: "Industry-leading noise cancellation.", description: "Premium wireless headphones with immersive sound.", finish: "Black", bestSellers: 3 },
  { id: "daily-glow-serum", name: "Daily Glow Serum", category: "beauty", price: 3299, rating: 4.6, reviews: 42, badge: "none", stock: 20, short: "A simple daily skin-care essential.", description: "A lightweight serum for a fresh everyday routine.", finish: "Clear" },
  { id: "linen-cushion", name: "Linen Cushion", category: "home", price: 4499, rating: 4.7, reviews: 28, badge: "none", stock: 16, short: "An easy update for your space.", description: "A soft linen cushion for a comfortable home.", finish: "Natural" },
];

const seedContent = {
  announcements: ["Free Worldwide Shipping Over $50", "Limited Time Deals Up To 20% Off", "Fresh Finds Every Week"],
  hero: { eyebrow: "TRENDING NOW", title: "Discover Products You'll Love", description: "Shop the latest trending products curated for modern lifestyles.", image: { url: photo, alt: "NovaTrend fashion collection" }, target: "/search?collection=new-arrivals" },
  promotions: [
    { id: "flash-sale", title: "Up To 20% Off", description: "Flash Sale", image: { url: photo, alt: "Flash sale collection" }, target: "/search?collection=sale" },
    { id: "new-collection", title: "Everyday Collection", description: "New Collection", image: { url: photo, alt: "New collection" }, target: "/search?collection=new-arrivals" },
  ],
  services: [
    { title: "Free Shipping", description: "On orders over $50", icon: "truck" },
    { title: "Secure Payments", description: "100% secure checkout", icon: "lock" },
    { title: "Easy Returns", description: "30-day return policy", icon: "return" },
    { title: "24/7 Support", description: "Always here to help", icon: "headset" },
  ],
};

let database: Database.Database | undefined;

function getDb() {
  if (database) return database;
  const dbPath = process.env.NOVATREND_DB_PATH || (process.env.VERCEL === "1"
    ? join(tmpdir(), "novatrend-storefront.sqlite")
    : join(process.cwd(), "data", "storefront.sqlite"));
  mkdirSync(dirname(dbPath), { recursive: true });
  const db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      slug TEXT PRIMARY KEY, name TEXT NOT NULL, image_url TEXT NOT NULL,
      image_alt TEXT NOT NULL, display_order INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, category_slug TEXT NOT NULL REFERENCES categories(slug),
      price_cents INTEGER NOT NULL, compare_at_cents INTEGER,
      image_url TEXT NOT NULL, image_alt TEXT NOT NULL,
      detail_image_url TEXT, detail_image_alt TEXT,
      rating REAL NOT NULL, review_count INTEGER NOT NULL, badge TEXT NOT NULL,
      stock INTEGER NOT NULL, max_per_order INTEGER NOT NULL,
      short_description TEXT NOT NULL, description TEXT NOT NULL,
      finish TEXT NOT NULL, highlights_json TEXT NOT NULL, display_order INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS collections (
      product_id TEXT NOT NULL REFERENCES products(id),
      collection TEXT NOT NULL, display_order INTEGER NOT NULL,
      PRIMARY KEY (product_id, collection)
    );
    CREATE TABLE IF NOT EXISTS storefront_content (key TEXT PRIMARY KEY, value_json TEXT NOT NULL);
  `);

  const count = db.prepare("SELECT COUNT(*) AS count FROM products").get() as { count: number };
  if (count.count === 0) {
    db.transaction(() => {
      const insertCategory = db.prepare("INSERT INTO categories VALUES (?, ?, ?, ?, ?)");
      for (const [slug, name, order] of seedCategories) insertCategory.run(slug, name, photo, `${name} collection`, order);

      const insertProduct = db.prepare(`INSERT INTO products VALUES (
        @id, @name, @category_slug, @price_cents, @compare_at_cents,
        @image_url, @image_alt, @detail_image_url, @detail_image_alt,
        @rating, @review_count, @badge, @stock, @max_per_order,
        @short_description, @description, @finish, @highlights_json, @display_order
      )`);
      const insertCollection = db.prepare("INSERT INTO collections VALUES (?, ?, ?)");
      seedProducts.forEach((item, index) => {
        insertProduct.run({
          id: item.id, name: item.name, category_slug: item.category,
          price_cents: item.price, compare_at_cents: item.compareAt ?? null,
          image_url: item.image ?? photo, image_alt: item.name,
          detail_image_url: item.detailImage ?? null, detail_image_alt: item.detailImage ? `${item.name} detail` : null,
          rating: item.rating, review_count: item.reviews, badge: item.badge,
          stock: item.stock, max_per_order: 10, short_description: item.short,
          description: item.description, finish: item.finish ?? "Standard",
          highlights_json: JSON.stringify(item.highlights ?? []), display_order: index + 1,
        });
        if (item.arrivals) insertCollection.run(item.id, "new-arrivals", item.arrivals);
        if (item.bestSellers) insertCollection.run(item.id, "best-sellers", item.bestSellers);
        if (item.compareAt) insertCollection.run(item.id, "sale", index + 1);
      });

      const insertContent = db.prepare("INSERT INTO storefront_content VALUES (?, ?)");
      for (const [key, value] of Object.entries(seedContent)) insertContent.run(key, JSON.stringify(value));
    })();
  }
  database = db;
  return db;
}

function money(amount: number): Money { return { amount, currency: "USD" }; }

function card(row: ProductRow): ProductCard {
  return {
    id: row.id, name: row.name, category: row.category_slug,
    price: money(row.price_cents),
    ...(row.compare_at_cents === null ? {} : { compareAtPrice: money(row.compare_at_cents) }),
    images: [{ url: row.image_url, alt: row.image_alt }],
    rating: row.rating, reviewCount: row.review_count, badge: row.badge,
    available: row.stock > 0, shortDescription: row.short_description,
  };
}

function category(row: CategoryRow): Category {
  return { slug: row.slug, name: row.name, image: { url: row.image_url, alt: row.image_alt } };
}

export function getCategories(): Category[] {
  const rows = getDb().prepare("SELECT slug, name, image_url, image_alt FROM categories ORDER BY display_order").all() as CategoryRow[];
  return rows.map(category);
}

function collectionProducts(collection: string, limit: number): ProductCard[] {
  const rows = getDb().prepare(`
    SELECT p.* FROM products p JOIN collections c ON c.product_id = p.id
    WHERE c.collection = ? ORDER BY c.display_order LIMIT ?
  `).all(collection, limit) as ProductRow[];
  return rows.map(card);
}

function content<T>(key: string): T {
  const row = getDb().prepare("SELECT value_json FROM storefront_content WHERE key = ?").get(key) as { value_json: string };
  return JSON.parse(row.value_json) as T;
}

export function getStorefront(): Storefront {
  return {
    announcements: content<Storefront["announcements"]>("announcements"),
    hero: content<Storefront["hero"]>("hero"),
    categories: getCategories(),
    newArrivals: collectionProducts("new-arrivals", 6),
    bestSellers: collectionProducts("best-sellers", 3),
    promotions: content<Storefront["promotions"]>("promotions"),
    services: content<Storefront["services"]>("services"),
  };
}

export function getProduct(id: string): ProductDetail | null {
  const row = getDb().prepare("SELECT * FROM products WHERE id = ?").get(id) as ProductRow | undefined;
  if (!row) return null;
  const images = card(row).images;
  if (row.detail_image_url) images.push({ url: row.detail_image_url, alt: row.detail_image_alt ?? row.name });
  return {
    ...card(row), images, description: row.description, finish: row.finish,
    highlights: JSON.parse(row.highlights_json) as string[], stock: row.stock,
    maxPerOrder: row.max_per_order,
  };
}

export function listProducts(filters: ProductFilters) {
  const clauses: string[] = [];
  const values: (string | number)[] = [];
  if (filters.q) {
    const escaped = escapeSqlLikePattern(filters.q);
    clauses.push("(p.name LIKE ? ESCAPE '\\' OR p.description LIKE ? ESCAPE '\\')");
    values.push(`%${escaped}%`, `%${escaped}%`);
  }
  if (filters.category) { clauses.push("p.category_slug = ?"); values.push(filters.category); }
  if (filters.collection) {
    clauses.push("EXISTS (SELECT 1 FROM collections c WHERE c.product_id = p.id AND c.collection = ?)");
    values.push(filters.collection);
  }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const order = {
    featured: "p.display_order ASC", "price-asc": "p.price_cents ASC, p.id ASC",
    "price-desc": "p.price_cents DESC, p.id ASC", newest: "p.display_order DESC",
  }[filters.sort ?? "featured"];
  const collectionOrder = filters.collection && (filters.sort ?? "featured") === "featured";
  const orderBy = collectionOrder
    ? "(SELECT c.display_order FROM collections c WHERE c.product_id = p.id AND c.collection = ?) ASC"
    : order;
  const db = getDb();
  const { total } = db.prepare(`SELECT COUNT(*) AS total FROM products p ${where}`).get(...values) as { total: number };
  const rows = db.prepare(`SELECT p.* FROM products p ${where} ORDER BY ${orderBy} LIMIT ? OFFSET ?`)
    .all(...values, ...(collectionOrder ? [filters.collection] : []), filters.limit, (filters.page - 1) * filters.limit) as ProductRow[];
  return { items: rows.map(card), page: filters.page, limit: filters.limit, total, totalPages: Math.ceil(total / filters.limit) };
}
