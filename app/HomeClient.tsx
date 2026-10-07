"use client";

import { Fragment, useEffect } from "react";
import Link from "next/link";
import { initNovaInteractions } from "./nova-interactions";
import type { Category, ProductCard, Storefront } from "../lib/catalog";

const categoryPhotos: Record<string, string> = {
  fashion: "photo-fashion", electronics: "photo-electronics", beauty: "photo-beauty",
  fitness: "photo-fitness", home: "photo-home", accessories: "photo-accessories",
};

const productPhotos: Record<string, string> = {
  "essential-hoodie": "photo-hoodie", "classic-hoodie": "photo-hoodie",
  "air-max-270": "photo-shoe", "wireless-headphone": "photo-headphones",
  "smart-watch-series-9": "photo-smartwatch", "stainless-steel-bottle": "photo-bottle",
  "aviator-sunglasses": "photo-glasses", "sony-wh-1000xm5": "photo-headphones",
};

const sellerPhotos: Record<string, string> = {
  "classic-hoodie": "seller-hoodie", "air-max-270": "seller-shoe",
  "sony-wh-1000xm5": "seller-headphones",
};

const floatingCards = [
  { id: "air-max-270", card: "shoe-card", image: "shoe-image" },
  { id: "smart-watch-series-9", card: "watch-card", image: "watch-image" },
  { id: "wireless-headphone", card: "headphones-card", image: "headphones-image" },
  { id: "stainless-steel-bottle", card: "bottle-card", image: "bottle-image" },
];

function price(amount: number) { return `$${(amount / 100).toFixed(2)}`; }
function productImageStyle(product: ProductCard) {
  return productPhotos[product.id] ? undefined : { backgroundImage: `url(${product.images[0]?.url})`, backgroundPosition: "center", backgroundSize: "cover" };
}

function CategoryCard({ category }: { category: Category }) {
  return <Link href={`/search?category=${encodeURIComponent(category.slug)}`} className="category-card"><div className={`category-photo ${categoryPhotos[category.slug] ?? ""}`} style={categoryPhotos[category.slug] ? undefined : { backgroundImage: `url(${category.image.url})`, backgroundSize: "cover" }}></div><div className="category-caption"><strong>{category.name}</strong><span>Shop Now</span><svg><use href="#i-arrow"/></svg></div></Link>;
}

function ArrivalCard({ product }: { product: ProductCard }) {
  const salePercent = product.compareAtPrice ? Math.round((1 - product.price.amount / product.compareAtPrice.amount) * 100) : 0;
  return <article className="product-card" data-product-id={product.id}><div className={`product-photo ${productPhotos[product.id] ?? ""}`} style={productImageStyle(product)}></div>{product.badge !== "none" && <span className={`product-badge ${product.badge === "sale" ? "badge-orange" : "badge-black"}`}>{product.badge === "sale" ? `-${salePercent}%` : product.badge === "new" ? "New" : "Bestseller"}</span>}<button className="heart-button" type="button" aria-label={`Favorite ${product.name}`} aria-pressed="false"><svg><use href="#i-heart"/></svg></button><div className="product-info"><h3><Link href={`/products/${product.id}`}>{product.name}</Link></h3><strong>{price(product.price.amount)} {product.compareAtPrice && <del>{price(product.compareAtPrice.amount)}</del>}</strong><div className="rating"><span>★★★★★</span><small>({product.reviewCount})</small></div><button className="add-cart" type="button" aria-label={product.available ? `Add ${product.name} to cart` : `${product.name} is out of stock`} disabled={!product.available}><svg><use href="#i-cart"/></svg></button></div></article>;
}

function SellerCard({ product }: { product: ProductCard }) {
  return <article className="seller-card" data-product-id={product.id}><div className={`seller-photo ${sellerPhotos[product.id] ?? ""}`} style={sellerPhotos[product.id] ? undefined : productImageStyle(product)}></div><span className="seller-badge">Bestseller</span><div className="seller-details"><h3><Link href={`/products/${product.id}`}>{product.name}</Link></h3><strong>{price(product.price.amount)}</strong><div className="rating"><span>★★★★★</span><small>({product.reviewCount})</small></div><p>{product.shortDescription}</p><div className="seller-actions"><button type="button" className="quick-add" disabled={!product.available}>{product.available ? "Quick Add" : "Out of stock"}</button><button type="button" className="cart-mini" aria-label={product.available ? `Add ${product.name} to cart` : `${product.name} is out of stock`} disabled={!product.available}><svg><use href="#i-cart"/></svg></button></div></div></article>;
}

export default function HomeClient({ data }: { data: Storefront }) {
  useEffect(() => initNovaInteractions(), []);

  return (
    <div className="nova-page">
    <svg className="icon-defs" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <symbol id="i-search" viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="7.2"/><path d="m16 16 5 5"/></symbol>
      <symbol id="i-heart" viewBox="0 0 24 24"><path d="M20.5 8.8c0 4.2-8.5 10-8.5 10s-8.5-5.8-8.5-10a4.7 4.7 0 0 1 8.5-2.7 4.7 4.7 0 0 1 8.5 2.7Z"/></symbol>
      <symbol id="i-user" viewBox="0 0 24 24"><circle cx="12" cy="7.4" r="3.6"/><path d="M4.3 20c.3-4.1 3.2-6.2 7.7-6.2s7.4 2.1 7.7 6.2Z"/></symbol>
      <symbol id="i-cart" viewBox="0 0 24 24"><path d="M2.2 3.5h2.9l2.3 12.1h11.5l2.4-8.9H6"/><circle cx="9.5" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></symbol>
      <symbol id="i-arrow" viewBox="0 0 24 24"><path d="M4 12h15m-6-6 6 6-6 6"/></symbol>
      <symbol id="i-chevron" viewBox="0 0 24 24"><path d="m7 10 5 5 5-5"/></symbol>
      <symbol id="i-truck" viewBox="0 0 24 24"><path d="M2 5h12v12H2zM14 9h4l4 4v4h-8z"/><circle cx="6.5" cy="18" r="1.7"/><circle cx="18" cy="18" r="1.7"/></symbol>
      <symbol id="i-lock" viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="12" rx="1"/><path d="M8 10V6a4 4 0 0 1 8 0v4m-4 4v4m-2-2h4"/></symbol>
      <symbol id="i-return" viewBox="0 0 24 24"><path d="M21 9a9 9 0 0 0-15.4-4L3 7.5M3 3v4.5h4.5M3 15a9 9 0 0 0 15.4 4l2.6-2.5M21 21v-4.5h-4.5"/></symbol>
      <symbol id="i-headset" viewBox="0 0 24 24"><path d="M3 13V11a9 9 0 0 1 18 0v2M3 13h3v7H5a2 2 0 0 1-2-2Zm18 0h-3v7h1a2 2 0 0 0 2-2Zm-3 7a5 5 0 0 1-5 3h-2"/></symbol>
      <symbol id="i-shield" viewBox="0 0 24 24"><path d="m12 2 8 3v6c0 5.3-3.1 9-8 11-4.9-2-8-5.7-8-11V5z"/><path d="m9 11 2 2 4-4"/></symbol>
      <symbol id="i-check" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/></symbol>
    </svg>

    <div className="announcement" aria-label="Store offers">
      {data.announcements.map((announcement, index) => <Fragment key={announcement}>{index > 0 && <i></i>}<span>{announcement}</span></Fragment>)}
    </div>

    <header className="site-header">
      <a href="#top" className="logo" aria-label="NovaTrend home">Nova<span>Trend</span></a>
      <nav className="main-nav" aria-label="Main navigation">
        <a className="active" href="#top">Home</a><Link href="/search">Shop</Link><Link href="/search?collection=new-arrivals">New Arrivals</Link><Link href="/search?collection=best-sellers">Best Sellers</Link>
        <a href="#categories">Categories <svg className="chevron"><use href="#i-chevron"/></svg></a><a href="#benefits">About</a><a href="#promotions">Blog</a><a href="#benefits">Contact</a>
      </nav>
      <div className="header-actions">
        <button className="icon-button search-toggle" type="button" aria-label="Open search" aria-expanded="false"><svg><use href="#i-search"/></svg></button>
        <button className="icon-button favorite-toggle" type="button" aria-label="Show favorites"><svg><use href="#i-heart"/></svg></button>
        <button className="icon-button account-toggle" type="button" aria-label="Account information"><svg><use href="#i-user"/></svg></button>
        <button className="icon-button cart-toggle" type="button" aria-label="View cart"><svg><use href="#i-cart"/></svg><span className="cart-count" aria-live="polite">0</span></button>
      </div>
      <form className="search-popover" role="search" action="/search" method="get" hidden><label htmlFor="site-search">Search products</label><input id="site-search" name="q" type="search" required placeholder="Search products…" /><button type="submit">Search</button></form>
    </header>

    <main id="top">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-photo" aria-hidden="true"></div>
        <div className="hero-content">
          <p className="eyebrow">{data.hero.eyebrow}</p>
          <h1 id="hero-title">{data.hero.title}</h1>
          <p className="hero-copy">{data.hero.description}</p>
          <div className="hero-ctas"><Link className="button button-orange" href={data.hero.target}>Shop Now <svg><use href="#i-arrow"/></svg></Link><a className="button button-outline" href="#categories">Explore Collection</a></div>
          <div className="trust-line"><div className="avatars" aria-hidden="true"><span className="avatar a1"></span><span className="avatar a2"></span><span className="avatar a3"></span><span className="avatar a4"></span></div><span>Loved by 50,000+ customers worldwide</span></div>
        </div>
        {floatingCards.map((item) => {
          const product = data.newArrivals.find((entry) => entry.id === item.id);
          return product ? <Link key={item.id} href={`/products/${product.id}`} className={`floating-card ${item.card}`} aria-label={`View ${product.name}`}><div className={`mini-image ${item.image}`}></div><strong>{product.name}</strong><b>{price(product.price.amount)}</b></Link> : null;
        })}
      </section>

      <section className="service-strip" aria-label="Our services">
        {data.services.map((service) => <div className="service" key={service.title}><svg><use href={`#i-${service.icon}`}/></svg><div><strong>{service.title}</strong><span>{service.description}</span></div></div>)}
      </section>

      <div className="page-sections">
        <section id="categories" className="section categories-section" aria-labelledby="category-heading">
          <div className="section-heading"><h2 id="category-heading">Shop by Categories</h2><Link href="/search">View All Categories <svg><use href="#i-arrow"/></svg></Link></div>
          <div id="category-list" className="category-list">{data.categories.map((category) => <CategoryCard key={category.slug} category={category} />)}</div>
        </section>

        <section id="arrivals" className="section arrivals-section" aria-labelledby="arrival-heading">
          <div className="section-heading"><h2 id="arrival-heading">New Arrivals</h2><Link href="/search?collection=new-arrivals">View All New Arrivals <svg><use href="#i-arrow"/></svg></Link></div>
          <button className="rail-arrow rail-prev" type="button" aria-label="Scroll arrivals left">‹</button>
          <div id="arrival-list" className="arrival-list">{data.newArrivals.map((product) => <ArrivalCard key={product.id} product={product} />)}</div>
          <button className="rail-arrow rail-next" type="button" aria-label="Scroll arrivals right">›</button>
        </section>

        <section id="best-sellers" className="section sellers-section" aria-labelledby="sellers-heading">
          <div className="section-heading"><h2 id="sellers-heading">Best Sellers</h2><Link href="/search?collection=best-sellers">View All Best Sellers <svg><use href="#i-arrow"/></svg></Link></div>
          <div id="seller-list" className="seller-list">{data.bestSellers.map((product) => <SellerCard key={product.id} product={product} />)}</div>
        </section>

        <section id="promotions" className="promotions" aria-label="Current promotions">
          {data.promotions.map((promotion) => <div key={promotion.id} className={`promo ${promotion.id === "flash-sale" ? "promo-sale" : "promo-summer"}`}><div className={`promo-photo ${promotion.id === "flash-sale" ? "sale-photo" : "summer-photo"}`} aria-hidden="true"></div><div className="promo-content"><p>{promotion.description}</p><h2>{promotion.title}</h2><Link href={promotion.target}>{promotion.id === "flash-sale" ? "Shop Sale Now" : "Shop Collection"}</Link></div></div>)}
        </section>

        <section id="benefits" className="benefits" aria-label="Why shop with NovaTrend">
          <div><svg><use href="#i-shield"/></svg><span><strong>Premium Quality</strong><small>Guaranteed best materials</small></span></div>
          <div><svg><use href="#i-truck"/></svg><span><strong>Fast Delivery</strong><small>Quick and reliable shipping</small></span></div>
          <div><svg><use href="#i-lock"/></svg><span><strong>Secure Checkout</strong><small>Your data is protected</small></span></div>
          <div><svg><use href="#i-check"/></svg><span><strong>Customer Satisfaction</strong><small>Top rated by our customers</small></span></div>
        </section>
      </div>
    </main>
    <div className="toast" role="status" aria-live="polite"></div>

    </div>
  );
}
