import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getProduct } from "../../../lib/catalog";
import styles from "./product.module.css";

export const metadata: Metadata = { title: "Product | NovaTrend" };

export default async function ProductPage({ params }: { params: Promise<{ productId: string }> }) {
  await connection();
  const { productId } = await params;
  const product = getProduct(productId);
  if (!product) notFound();

  return <main className={styles.page} data-catalog-product>
    <header className={styles.header}><Link className={styles.brand} href="/">Nova<span>Trend</span></Link><Link href="/search">← Back to products</Link></header>
    <div className={styles.layout}>
      <div className={styles.image}><div className={styles.imageInner} style={{ backgroundImage: `url(${product.images[0].url})` }} role="img" aria-label={product.images[0].alt}></div></div>
      <div className={styles.details}>
        <p className={styles.eyebrow}>{product.category.toUpperCase()} / NOVATREND</p>
        <h1>{product.name}</h1>
        <p className={styles.rating}>★ {product.rating.toFixed(1)} · {product.reviewCount} reviews</p>
        <strong className={styles.price}>${(product.price.amount / 100).toFixed(2)}</strong>
        {product.compareAtPrice && <del className={styles.compare}>${(product.compareAtPrice.amount / 100).toFixed(2)}</del>}
        <p className={styles.description}>{product.description}</p>
        <p><strong>Finish:</strong> {product.finish}</p>
        <p><strong>Availability:</strong> {product.available ? `${product.stock} in stock` : "Out of stock"}</p>
        {product.highlights.length > 0 && <ul>{product.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul>}
        <Link className={styles.action} href="/search">Explore more products →</Link>
      </div>
    </div>
  </main>;
}
