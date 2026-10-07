import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { DialogDemo } from "./DialogDemo";
import { QuantityDemo } from "./QuantityDemo";
import "./design.css";

export const metadata: Metadata = {
  title: "Design System | NovaTrend",
  description: "NovaTrend color, typography, spacing, shape, and component guide from DESIGN.md.",
};

type TypeStyle = {
  fontFamily?: string;
  fontSize?: string;
  fontWeight?: number | string;
  lineHeight?: number | string;
  letterSpacing?: string;
};

type DesignTokens = {
  name: string;
  description?: string;
  colors: Record<string, string>;
  typography: Record<string, TypeStyle>;
  spacing: Record<string, string | number>;
  rounded: Record<string, string>;
  components: Record<string, Record<string, string>>;
};

function readDesign() {
  const source = readFileSync(join(process.cwd(), "DESIGN.md"), "utf8");
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) throw new Error("DESIGN.md needs YAML frontmatter.");
  const tokens = parse(match[1]) as DesignTokens;
  if (!tokens?.colors || !tokens?.typography || !tokens?.spacing || !tokens?.rounded) {
    throw new Error("DESIGN.md is missing required design token groups.");
  }
  return { tokens, prose: source.slice(match[0].length) };
}

function title(key: string) {
  return key.replace(/[-_]/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function plain(text: string) {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\{(?:colors|typography|spacing|rounded)\.([\w-]+)\}/g, "$1")
    .replace(/\*\*/g, "")
    .replace(/`/g, "")
    .trim();
}

function sectionBody(prose: string, heading: string) {
  const lines = prose.split(/\r?\n/);
  const start = lines.findIndex((line) => line.trim() === `## ${heading}`);
  if (start < 0) return "";
  const end = lines.findIndex((line, index) => index > start && line.startsWith("## "));
  return lines.slice(start + 1, end < 0 ? undefined : end).join("\n").trim();
}

const colorDescriptions: Record<string, string> = {
  accent: "Primary actions, sale messages, active navigation, and the logo accent.",
  ink: "Headlines, important labels, and dark controls.",
  muted: "Descriptions and supporting product information.",
  canvas: "The clean page background.",
  surface: "Card and control surfaces.",
  "surface-soft": "Quiet panels and merchandise tiles.",
  border: "Hairline dividers and outline controls.",
  "on-accent": "Text and icons placed on the orange accent.",
};

const nav = [
  ["overview", "Overview"],
  ["colors", "Colors"],
  ["typography", "Typography"],
  ["layout", "Layout & spacing"],
  ["elevation", "Elevation"],
  ["shapes", "Shapes"],
  ["components", "Components"],
  ["forms", "Forms"],
  ["dialog", "Dialog"],
  ["guidance", "Guidance"],
];

export default function DesignPage() {
  const { tokens, prose } = readDesign();
  const colors = tokens.colors;
  const overview = sectionBody(prose, "Overview").split(/\n\s*\n/)[0] ?? "";
  const guidance = sectionBody(prose, "Do's and Don'ts")
    .split("\n")
    .filter((line) => /^[-*] /.test(line))
    .map((line) => plain(line.slice(2)));
  const theme = {
    "--ds-accent": colors.accent ?? colors.primary ?? "#f44713",
    "--ds-ink": colors.ink ?? "#111111",
    "--ds-muted": colors.muted ?? "#6f6f6f",
    "--ds-canvas": colors.canvas ?? "#ffffff",
    "--ds-surface": colors.surface ?? "#ffffff",
    "--ds-soft": colors["surface-soft"] ?? "#f7f7f7",
    "--ds-border": colors.border ?? "#e5e5e5",
    "--ds-on-accent": colors["on-accent"] ?? "#ffffff",
    "--ds-chrome": colors.chrome ?? "#050505",
    "--ds-hero": colors.hero ?? "#fafafa",
    "--ds-rating": colors.rating ?? "#f47723",
    "--ds-bestseller": colors.bestseller ?? "#ffbc38",
    "--ds-sale-start": colors["sale-start"] ?? "#ff4a1d",
    "--ds-sale-middle": colors["sale-middle"] ?? "#ff5c36",
    "--ds-sale-end": colors["sale-end"] ?? "#ff806f",
    "--ds-overlay": colors.overlay ?? "rgba(5, 5, 5, 0.56)",
    "--ds-dialog-width": tokens.components?.dialog?.width ?? "440px",
    "--ds-dialog-radius": tokens.rounded.card ?? "7px",
    "--ds-button-radius": tokens.rounded.button ?? "3px",
    "--ds-dialog-padding": tokens.spacing["dialog-padding"] ?? "24px",
    "--ds-dialog-action-height": tokens.spacing["dialog-action-height"] ?? "44px",
    "--ds-dialog-title-size": tokens.typography["dialog-title"]?.fontSize ?? "22px",
    "--ds-dialog-body-size": tokens.typography["dialog-body"]?.fontSize ?? "14px",
    "--ds-dialog-action-size": tokens.typography["dialog-action"]?.fontSize ?? "12px",
    "--ds-detail-control-height": tokens.spacing["detail-control-height"] ?? "48px",
  } as CSSProperties;
  const entries = <T,>(record: Record<string, T>) => Object.entries(record);

  return (
    <div className="design-page" style={theme}>
      <header className="ds-topbar">
        <Link className="ds-brand" href="/" aria-label="NovaTrend homepage">Nova<span>Trend</span></Link>
        <span className="ds-topbar-label">DESIGN SYSTEM</span>
        <Link className="ds-store-link" href="/">View storefront <span aria-hidden="true">↗</span></Link>
      </header>

      <section className="ds-hero" id="overview">
        <div className="ds-hero-copy">
          <p className="ds-eyebrow">NOVA / VISUAL LANGUAGE <span>01</span></p>
          <h1>Design with<br /><em>direction.</em></h1>
          <p>A living style guide for the NovaTrend storefront, generated from the tokens and rules in <code>DESIGN.md</code>.</p>
          <div className="ds-hero-actions"><a href="#colors">Explore the system <span aria-hidden="true">↗</span></a><Link href="/">Back to the store</Link></div>
        </div>
        <div className="ds-hero-art" aria-hidden="true">
          <div className="ds-hero-orange" />
          <div className="ds-hero-photo" />
          <div className="ds-hero-ticket"><span>THE NOVATREND EDIT</span><strong>Made to be seen.</strong><small>DESIGN SYSTEM / 2026</small></div>
        </div>
      </section>

      <div className="ds-shell">
        <aside className="ds-sidebar" aria-label="Design system sections">
          <p>CONTENTS</p>
          <nav>{nav.map(([id, label], index) => <a href={`#${id}`} key={id}><span>{String(index + 1).padStart(2, "0")}</span>{label}</a>)}</nav>
          <div className="ds-sidebar-note"><span className="ds-sidebar-dot" /> Source: root DESIGN.md</div>
        </aside>

        <main className="ds-content">
          <section className="ds-section ds-intro" aria-labelledby="intro-title">
            <div className="ds-section-head"><span>01 / OVERVIEW</span><h2 id="intro-title">A bold retail canvas.</h2></div>
            <p>{plain(overview) || tokens.description}</p>
            <div className="ds-principles"><div><b>01</b><strong>Clear hierarchy</strong><span>Large headlines lead; product detail stays compact.</span></div><div><b>02</b><strong>One energetic accent</strong><span>Orange marks action and promotion against quiet neutrals.</span></div><div><b>03</b><strong>Merchandise first</strong><span>Photography carries the story inside simple cards.</span></div></div>
          </section>

          <section className="ds-section" id="colors" aria-labelledby="colors-title">
            <div className="ds-section-head"><span>02 / COLORS</span><h2 id="colors-title">Color palette</h2><p>Semantic roles from the <code>colors</code> block. Each swatch is read directly from <code>DESIGN.md</code>.</p></div>
            <div className="ds-color-grid">{entries(colors).map(([name, value]) => <div className="ds-color-card" key={name}><div className="ds-swatch" style={{ backgroundColor: value }} /><div className="ds-color-meta"><strong>{title(name)}</strong><code>{value}</code></div><p>{colorDescriptions[name] ?? "Supporting color in the NovaTrend visual system."}</p></div>)}</div>
          </section>

          <section className="ds-section" id="typography" aria-labelledby="type-title">
            <div className="ds-section-head"><span>03 / TYPOGRAPHY</span><h2 id="type-title">Type scale</h2><p>Arial and Helvetica keep the storefront direct and familiar. Weight and scale provide the hierarchy.</p></div>
            <div className="ds-type-list">{entries(tokens.typography).map(([name, spec]) => <div className="ds-type-row" key={name}><div className="ds-type-label"><strong>{title(name)}</strong><span>{spec.fontSize} / {spec.fontWeight} / {spec.lineHeight ?? "normal"}</span></div><div className="ds-type-sample" style={{ fontFamily: spec.fontFamily, fontSize: spec.fontSize, fontWeight: spec.fontWeight, lineHeight: spec.lineHeight, letterSpacing: spec.letterSpacing }}>Discover products you&rsquo;ll love.</div></div>)}</div>
          </section>

          <section className="ds-section" id="layout" aria-labelledby="layout-title">
            <div className="ds-section-head"><span>04 / LAYOUT</span><h2 id="layout-title">Spacing & rhythm</h2><p>The reference uses tight spacing at 736px. Desktop scales the composition; mobile enlarges controls and rearranges content.</p></div>
            <div className="ds-spacing-list">{entries(tokens.spacing).map(([name, value]) => <div className="ds-spacing-row" key={name}><strong>{title(name)}</strong><div className="ds-spacing-track"><span style={{ width: `min(100%, ${Math.max(4, Number.parseFloat(String(value)) * 3)}px)` }} /></div><code>{value}</code></div>)}</div>
            <div className="ds-layout-example"><div><span>DESKTOP COMPOSITION</span><strong>736px</strong><small>Reference coordinate space</small></div><div><span>MOBILE BREAKPOINT</span><strong>640px</strong><small>Two-column service and benefit rows</small></div><div><span>CONTENT INSET</span><strong>36px</strong><small>At the reference width</small></div></div>
          </section>

          <section className="ds-section" id="elevation" aria-labelledby="elevation-title">
            <div className="ds-section-head"><span>05 / ELEVATION</span><h2 id="elevation-title">Depth with restraint</h2><p>Most cards rely on tone and spacing. Soft shadows belong to floating hero products and small overlays.</p></div>
            <div className="ds-depth-grid"><div className="ds-depth-card ds-depth-flat"><b>01</b><strong>Flat surface</strong><span>Quiet merchandise panels</span></div><div className="ds-depth-card ds-depth-soft"><b>02</b><strong>Soft lift</strong><span>Category and compact cards</span></div><div className="ds-depth-card ds-depth-float"><b>03</b><strong>Floating card</strong><span>Hero product callouts</span></div></div>
          </section>

          <section className="ds-section" id="shapes" aria-labelledby="shapes-title">
            <div className="ds-section-head"><span>06 / SHAPES</span><h2 id="shapes-title">Soft geometry</h2><p>Small radii keep controls crisp; cards are slightly softer; circular controls remain distinct.</p></div>
            <div className="ds-radius-grid">{entries(tokens.rounded).map(([name, value]) => <div className="ds-radius-card" key={name}><div style={{ borderRadius: value }} /><strong>{title(name)}</strong><code>{value}</code></div>)}</div>
          </section>

          <section className="ds-section" id="components" aria-labelledby="components-title">
            <div className="ds-section-head"><span>07 / COMPONENTS</span><h2 id="components-title">The storefront kit</h2><p>Examples show how the tokens come together in buttons, labels, cards, and promotional surfaces. Demo controls are enlarged for legibility; the table below lists the exact tokens.</p></div>
            <div className="ds-component-grid">
              <div className="ds-component-panel"><div className="ds-panel-title"><strong>Actions</strong><span>BUTTONS / LINKS</span></div><div className="ds-action-samples"><button className="ds-button-primary">Shop Now <span>→</span></button><button className="ds-button-outline">Explore Collection</button><Link href="/" className="ds-text-link">View all products <span>→</span></Link></div></div>
              <div className="ds-component-panel"><div className="ds-panel-title"><strong>Status & labels</strong><span>BADGES</span></div><div className="ds-badge-samples"><span className="ds-badge-black">New</span><span className="ds-badge-orange">-20%</span><span className="ds-badge-yellow">Bestseller</span></div><p className="ds-panel-note">Badges add quick information without competing with the product image.</p></div>
              <div className="ds-component-panel ds-component-product"><div className="ds-panel-title"><strong>Product card</strong><span>MERCHANDISE</span></div><div className="ds-example-product"><div className="ds-example-product-photo" /><div><span className="ds-badge-black">New</span><h3><Link href="/products/wireless-headphone">Wireless Headphone</Link></h3><strong>$39.99</strong><p><span>★★★★★</span> (156)</p><Link href="/products/wireless-headphone" aria-label="View Wireless Headphone detail">→</Link></div></div></div>
              <div className="ds-component-panel ds-component-promo"><div className="ds-panel-title"><strong>Promotion</strong><span>CAMPAIGN</span></div><div className="ds-promo-sample"><p>FLASH SALE</p><h3>Up to 70% Off</h3><span>Selected styles, limited time.</span><Link href="/">Shop sale <span>→</span></Link></div></div>
              <div className="ds-component-panel ds-component-quantity"><div className="ds-panel-title"><strong>Quantity selector</strong><span>COMMERCE CONTROL</span></div><QuantityDemo /><Link className="ds-quantity-link" href="/products/wireless-headphone">See it on the product page <span>→</span></Link></div>
            </div>
            <div className="ds-token-table"><div className="ds-panel-title"><strong>Component tokens</strong><span>FROM DESIGN.MD</span></div><div className="ds-token-rows">{entries(tokens.components ?? {}).map(([name, properties]) => <div key={name}><strong>{name}</strong><span>{entries(properties).map(([key, value]) => `${key}: ${value}`).join(" · ")}</span></div>)}</div></div>
          </section>

          <section className="ds-section" id="forms" aria-labelledby="forms-title">
            <div className="ds-section-head"><span>08 / FORMS</span><h2 id="forms-title">Search & input states</h2><p>The storefront search opens in a compact white popover. Its neutral border keeps attention on the catalog, while the orange focus state signals interaction.</p></div>
            <div className="ds-form-grid">
              <div className="ds-form-example"><span>DEFAULT</span><label htmlFor="ds-search-default">Search products</label><input id="ds-search-default" type="search" placeholder="Search products…" readOnly /><small>White surface · quiet border · dark text</small></div>
              <div className="ds-form-example"><span>FOCUS</span><label htmlFor="ds-search-focus">Search products</label><input id="ds-search-focus" type="search" value="Running shoes" readOnly className="ds-input-focus" /><small>Orange focus outline from the storefront search control</small></div>
            </div>
          </section>

          <section className="ds-section" id="dialog" aria-labelledby="dialog-title">
            <div className="ds-section-head"><span>09 / DIALOG</span><h2 id="dialog-title">A focused moment.</h2><p>A new component built from the Dialog tokens in <code>DESIGN.md</code>. Open the live preview to check its visual style and modal behavior.</p></div>
            <DialogDemo />
            <div className="ds-dialog-spec-grid">
              <div><span>MAX WIDTH</span><strong>{tokens.components.dialog.width}</strong></div>
              <div><span>PANEL RADIUS</span><strong>{tokens.rounded.card}</strong></div>
              <div><span>CONTENT INSET</span><strong>{tokens.spacing["dialog-padding"]}</strong></div>
              <div><span>ACTION HEIGHT</span><strong>{tokens.spacing["dialog-action-height"]}</strong></div>
            </div>
            <p className="ds-dialog-behavior">The dialog uses the native modal element: Escape, backdrop click, and the close button dismiss it; focus returns to the trigger. Actions stack on narrow screens.</p>
          </section>

          <section className="ds-section ds-guidance" id="guidance" aria-labelledby="guidance-title">
            <div className="ds-section-head"><span>10 / GUIDANCE</span><h2 id="guidance-title">Keep it recognizably NovaTrend.</h2></div>
            <div className="ds-guidance-grid">{guidance.length ? guidance.map((item, index) => <div key={item}><b>{String(index + 1).padStart(2, "0")}</b><p>{item}</p></div>) : <div><p>Use the single orange accent with confident type, quiet surfaces, and product-led photography.</p></div>}</div>
          </section>
        </main>
      </div>
      <footer className="ds-footer"><span>Nova<span>Trend</span> / Design System</span><Link href="/">Return to storefront ↗</Link><small>Defined in DESIGN.md</small></footer>
    </div>
  );
}
