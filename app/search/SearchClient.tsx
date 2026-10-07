"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Category, ProductCard } from "../../lib/catalog";
import styles from "./search.module.css";

type Query = { q: string; category: string; collection: string; sort: string; page: string };
type Results = { items: ProductCard[]; page: number; limit: number; total: number; totalPages: number };

const photos: Record<string, string> = {
  "essential-hoodie": "photo-hoodie", "classic-hoodie": "photo-hoodie",
  "air-max-270": "photo-shoe", "wireless-headphone": "photo-headphones",
  "smart-watch-series-9": "photo-smartwatch", "stainless-steel-bottle": "photo-bottle",
  "aviator-sunglasses": "photo-glasses", "sony-wh-1000xm5": "photo-headphones",
};

function urlFor(query: Query, page: number) {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.category) params.set("category", query.category);
  if (query.collection) params.set("collection", query.collection);
  if (query.sort) params.set("sort", query.sort);
  params.set("page", String(page));
  return `/search?${params.toString()}`;
}

export default function SearchClient({ query }: { query: Query }) {
  const { q, category, collection, sort, page } = query;
  const [results, setResults] = useState<Results | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries({ q, category, collection, sort, page })) if (value) params.set(key, value);

    Promise.all([
      fetch(`/api/products?${params.toString()}`),
      fetch("/api/categories"),
    ]).then(async ([productsResponse, categoriesResponse]) => {
      const products = await productsResponse.json();
      if (!productsResponse.ok) throw new Error(products.error?.message ?? "Could not load products.");
      if (!categoriesResponse.ok) throw new Error("Could not load categories.");
      const categoryData = await categoriesResponse.json();
      if (!active) return;
      setResults(products as Results);
      setCategories(categoryData.items as Category[]);
      setError("");
    }).catch((failure: Error) => {
      if (!active) return;
      setError(failure.message);
    });

    return () => { active = false; };
  }, [q, category, collection, sort, page]);

  const heading = query.q ? `Results for “${query.q}”` : query.collection === "new-arrivals" ? "New Arrivals" : query.collection === "best-sellers" ? "Best Sellers" : query.collection === "sale" ? "Sale" : "Shop all products";

  return <main className={styles.page} data-search-page>
    <header className={styles.header}><Link href="/" className={styles.brand}>Nova<span>Trend</span></Link><Link href="/">← Back to home</Link></header>
    <div className={styles.content}>
      <p className={styles.eyebrow}>THE NOVATREND EDIT / CATALOG</p>
      <h1>{heading}</h1>
      <p className={styles.intro}>Search the live catalog and browse products by category or collection.</p>
      <form action="/search" method="get" className={styles.form} role="search">
        <label>Search products<input type="search" name="q" defaultValue={query.q} placeholder="Try headphone, hoodie, or bottle" /></label>
        <label>Category<select name="category" defaultValue={query.category}><option value="">All categories</option>{query.category && !categories.some((category) => category.slug === query.category) && <option value={query.category}>{query.category}</option>}{categories.map((category) => <option value={category.slug} key={category.slug}>{category.name}</option>)}</select></label>
        <label>Collection<select name="collection" defaultValue={query.collection}><option value="">All products</option><option value="new-arrivals">New arrivals</option><option value="best-sellers">Best sellers</option><option value="sale">Sale</option></select></label>
        <label>Sort<select name="sort" defaultValue={query.sort || "featured"}><option value="featured">Featured</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="newest">Newest</option></select></label>
        <button type="submit">Search →</button>
      </form>

      {error ? <p role="alert" className={styles.message}>{error}</p> : results === null ? <p role="status" className={styles.message}>Loading products…</p> : <>
        <p className={styles.count}>{results.total} {results.total === 1 ? "product" : "products"} found</p>
        {results.items.length === 0 ? <p className={styles.message}>No matching products found. Try a different search or category.</p> : <div className={styles.grid}>
          {results.items.map((product) => <Link href={`/products/${product.id}`} key={product.id} className={styles.card}>
            <div className={styles.image}><div className={`product-photo ${photos[product.id] ?? ""} ${styles.sprite}`} style={photos[product.id] ? undefined : { backgroundImage: `url(${product.images[0].url})`, backgroundPosition: "center", backgroundSize: "cover" }} /></div>
            <div className={styles.cardBody}><span className={styles.category}>{categories.find((category) => category.slug === product.category)?.name ?? product.category}</span><h2>{product.name}</h2><strong>${(product.price.amount / 100).toFixed(2)}</strong>{product.compareAtPrice && <del>${(product.compareAtPrice.amount / 100).toFixed(2)}</del>}<small>★ {product.rating.toFixed(1)} · {product.reviewCount} reviews</small></div>
          </Link>)}
        </div>}
        {results.totalPages > 1 && <nav aria-label="Pagination" className={styles.pagination}>
          {results.page > 1 && <Link href={urlFor(query, results.page - 1)}>← Previous</Link>}
          <span>Page {results.page} of {results.totalPages}</span>
          {results.page < results.totalPages && <Link href={urlFor(query, results.page + 1)}>Next →</Link>}
        </nav>}
      </>}
    </div>
  </main>;
}
