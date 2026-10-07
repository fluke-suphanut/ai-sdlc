import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getProduct } from "../../../lib/catalog";
import { ProductDetail } from "./ProductDetail";
import "./product.css";

export const metadata: Metadata = {
  title: "Wireless Headphone | NovaTrend",
  description: "Explore the Wireless Headphone, a thoughtfully chosen everyday audio essential from NovaTrend.",
};

type Tokens = {
  colors: Record<string, string>;
  rounded: Record<string, string>;
  spacing: Record<string, string>;
  typography: Record<string, { fontSize: string }>;
};

function designTheme(): CSSProperties {
  const source = readFileSync(join(process.cwd(), "DESIGN.md"), "utf8");
  const frontmatter = source.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!frontmatter) throw new Error("DESIGN.md needs YAML frontmatter.");
  const tokens = parse(frontmatter[1]) as Tokens;
  return {
    "--ds-accent": tokens.colors.accent,
    "--ds-on-accent": tokens.colors["on-accent"],
    "--ds-ink": tokens.colors.ink,
    "--ds-muted": tokens.colors.muted,
    "--ds-canvas": tokens.colors.canvas,
    "--ds-surface": tokens.colors.surface,
    "--ds-soft": tokens.colors["surface-soft"],
    "--ds-border": tokens.colors.border,
    "--ds-chrome": tokens.colors.chrome,
    "--ds-rating": tokens.colors.rating,
    "--ds-overlay": tokens.colors.overlay,
    "--ds-button-radius": tokens.rounded.button,
    "--ds-card-radius": tokens.rounded.card,
    "--ds-detail-control-height": tokens.spacing["detail-control-height"],
    "--ds-detail-section-gap": tokens.spacing["detail-section-gap"],
    "--ds-detail-title-size": tokens.typography["detail-title"].fontSize,
    "--ds-detail-body-size": tokens.typography["detail-body"].fontSize,
    "--ds-detail-price-size": tokens.typography["detail-price"].fontSize,
    "--ds-dialog-width": "440px",
    "--ds-dialog-radius": tokens.rounded.card,
    "--ds-dialog-padding": tokens.spacing["dialog-padding"],
    "--ds-dialog-action-height": tokens.spacing["dialog-action-height"],
    "--ds-dialog-title-size": tokens.typography["dialog-title"].fontSize,
    "--ds-dialog-body-size": tokens.typography["dialog-body"].fontSize,
    "--ds-dialog-action-size": tokens.typography["dialog-action"].fontSize,
  } as CSSProperties;
}

export default async function WirelessHeadphonePage() {
  await connection();
  const product = getProduct("wireless-headphone");
  if (!product) notFound();
  return <div className="pd-page" style={designTheme()}><ProductDetail product={product} /></div>;
}
