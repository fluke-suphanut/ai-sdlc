"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { ProductDetail as CatalogProduct } from "../../../lib/catalog";
import { Dialog } from "../../../components/Dialog";
import { ProductGallery } from "../../../components/ProductGallery";
import { QuantitySelector } from "../../../components/QuantitySelector";

export function ProductDetail({ product }: { product: CatalogProduct }) {
  const price = product.price.amount / 100;
  const images = product.images.map((image, index) => ({ src: image.url, alt: image.alt, label: index === 0 ? "full product" : "material detail" }));
  const [firstWord, ...restOfName] = product.name.split(" ");
  const [quantity, setQuantity] = useState(1);
  const [bagCount, setBagCount] = useState(0);
  const [lastAddedQuantity, setLastAddedQuantity] = useState(0);
  const [saved, setSaved] = useState(false);
  const [dialogMode, setDialogMode] = useState<"added" | "bag" | null>(null);
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const bagButtonRef = useRef<HTMLButtonElement>(null);
  const bagLimit = Math.max(0, Math.min(product.maxPerOrder, product.stock));
  const remaining = Math.max(0, bagLimit - bagCount);

  function addToBag() {
    if (!product.available || quantity > remaining) return;
    setBagCount((count) => count + quantity);
    setLastAddedQuantity(quantity);
    setQuantity(1);
    setDialogMode("added");
  }

  const bagSummary = bagCount === 0
    ? `Your bag is empty. Choose a quantity and add the ${product.name} to get started.`
    : `${bagCount} ${product.name}${bagCount === 1 ? "" : "s"} in your bag · $${(bagCount * price).toFixed(2)} subtotal.`;

  return (
    <>
      <div className="pd-announcement"><span>FREE WORLDWIDE SHIPPING ON ORDERS OVER $50</span><span>EVERYDAY FINDS, THOUGHTFULLY CHOSEN</span></div>
      <header className="pd-header">
        <div className="pd-header-inner">
          <Link href="/" className="pd-logo" aria-label="NovaTrend home">Nova<span>Trend</span></Link>
          <nav className="pd-nav" aria-label="Store navigation">
            <Link href="/#arrivals">Shop</Link>
            <Link href="/#categories">Categories</Link>
            <Link href="/#best-sellers">Best sellers</Link>
          </nav>
          <button className="pd-bag" type="button" ref={bagButtonRef} onClick={() => setDialogMode("bag")} aria-label={`Open bag, ${bagCount} items`} data-bag-open>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16l-1.2 12H5.2L4 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></svg>
            <span>Bag</span><b data-bag-count>{bagCount}</b>
          </button>
        </div>
      </header>

      <main className="pd-main">
        <nav className="pd-breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/#categories">Electronics</Link><span aria-hidden="true">/</span><span aria-current="page">Wireless Headphone</span>
        </nav>

        <div className="pd-product-layout">
          <ProductGallery images={images} badge="NEW ARRIVAL" />

          <section className="pd-product-info" aria-labelledby="pd-product-title">
            <p className="pd-kicker">THE NOVATREND EDIT <span>—</span> AUDIO / 001</p>
            <h1 id="pd-product-title">{firstWord}<br />{restOfName.join(" ")}<span>.</span></h1>
            <p className="pd-subtitle">A little more quiet. A lot more you.</p>
            <div className="pd-review-line" aria-label={`Rated ${product.rating} out of 5 from ${product.reviewCount} reviews`}><span aria-hidden="true">★★★★★</span><strong>{product.rating.toFixed(1)}</strong><span className="pd-review-divider" aria-hidden="true" /><span>{product.reviewCount} reviews</span></div>
            <div className="pd-price-row"><strong>${price.toFixed(2)}</strong><span>{product.shortDescription}</span></div>
            <p className="pd-description">{product.description}</p>

            <div className="pd-finish"><div><span>FINISH</span><strong>{product.finish}</strong></div><span className="pd-finish-swatch" aria-label={`${product.finish} finish`} /></div>

            <div className="pd-purchase">
              <span className="pd-field-label">QUANTITY</span>
              <div className="pd-purchase-row">
                <QuantitySelector value={quantity} onChange={setQuantity} label="Quantity" max={Math.max(1, remaining)} />
                <button ref={addButtonRef} className="pd-add-button" type="button" onClick={addToBag} disabled={!product.available || remaining === 0} data-add-to-bag>{!product.available ? "Out of stock" : remaining === 0 ? "Order limit reached" : "Add to bag"} <span aria-hidden="true">→</span></button>
              </div>
              <button className={`pd-save-button${saved ? " is-saved" : ""}`} type="button" aria-pressed={saved} onClick={() => setSaved((value) => !value)} data-save-button>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 8.8c0 4.2-8.5 10-8.5 10s-8.5-5.8-8.5-10a4.7 4.7 0 0 1 8.5-2.7 4.7 4.7 0 0 1 8.5 2.7Z"/></svg>
                {saved ? "Saved to favorites" : "Save for later"}
              </button>
              <span className="pd-save-status" role="status">{saved ? `${product.name} saved to favorites.` : ""}</span>
            </div>

            <div className="pd-service-note"><span className="pd-service-icon" aria-hidden="true">↗</span><div><strong>Easy, considered shopping.</strong><span>Free worldwide shipping over $50 · Secure checkout</span></div></div>
          </section>
        </div>

        <section className="pd-story" aria-labelledby="pd-story-title">
          <div className="pd-story-heading"><p className="pd-kicker">MADE FOR YOUR EVERYDAY</p><h2 id="pd-story-title">Good sound.<br /><span>Anywhere you go.</span></h2></div>
          <div className="pd-story-copy"><p>From the first song of the morning to the last call of the day, Wireless Headphone keeps your listening simple and comfortable.</p><Link href="/#arrivals">Explore more new arrivals <span aria-hidden="true">↗</span></Link></div>
        </section>
        <section className="pd-features" aria-label="Product highlights">
          <div><span>01 / FEEL</span><h3>Comfort, all day.</h3><p>Cushioned ear cups and an adjustable fit settle in naturally for longer listening sessions.</p></div>
          <div><span>02 / SOUND</span><h3>Stay in your moment.</h3><p>Put your favorite music, podcasts, and calls at the center of your day.</p></div>
          <div><span>03 / STYLE</span><h3>Quietly confident.</h3><p>A matte graphite finish and clean lines go with whatever the day has planned.</p></div>
        </section>
      </main>

      <footer className="pd-footer"><Link href="/" className="pd-logo">Nova<span>Trend</span></Link><p>Discover products you&rsquo;ll love.</p><Link href="/design">Explore the design system <span aria-hidden="true">↗</span></Link></footer>

      <Dialog
        open={dialogMode !== null}
        onOpenChange={(open) => { if (!open) setDialogMode(null); }}
        returnFocusRef={dialogMode === "bag" ? bagButtonRef : addButtonRef}
        eyebrow={dialogMode === "added" ? "GOOD CHOICE" : "YOUR BAG"}
        title={dialogMode === "added" ? "Added to your bag." : "Your bag"}
        description={dialogMode === "added" ? `${lastAddedQuantity} ${product.name}${lastAddedQuantity === 1 ? "" : "s"} added. ${bagSummary}` : bagSummary}
        primaryAction={{ label: "Continue shopping" }}
      />
    </>
  );
}
