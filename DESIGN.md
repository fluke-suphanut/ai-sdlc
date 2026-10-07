---
version: alpha
name: NovaTrend
description: A compact, image-led retail storefront with a white canvas, near-black type, and one vivid orange action color. Dense merchandise rails and small utility labels support a large editorial hero; photographic products supply most of the visual texture.
colors:
  accent: "#F44713"
  on-accent: "#FFFFFF"
  primary: "#F44713"
  on-primary: "#FFFFFF"
  ink: "#111111"
  chrome: "#050505"
  body: "#444444"
  muted: "#6F6F6F"
  canvas: "#FFFFFF"
  hero: "#FAFAFA"
  surface: "#F8F8F8"
  surface-soft: "#F9F9F9"
  card: "#F8F8F8"
  caption: "#F9F9F9"
  border: "#E5E5E5"
  overlay: "rgba(5, 5, 5, 0.56)"
  rating: "#F47723"
  bestseller: "#FFBC38"
  sale-start: "#FF4A1D"
  sale-middle: "#FF5C36"
  sale-end: "#FF806F"
  collection: "#090909"
typography:
  brand:
    fontFamily: "Arial, Helvetica, sans-serif"
    fontSize: 18px
    fontWeight: 800
    lineHeight: 1
    letterSpacing: -1px
  hero-display:
    fontFamily: "Arial, Helvetica, sans-serif"
    fontSize: 33.5px
    fontWeight: 800
    lineHeight: 1.244
    letterSpacing: -1.5px
  hero-body:
    fontFamily: "Arial, Helvetica, sans-serif"
    fontSize: 11.5px
    fontWeight: 400
    lineHeight: 1.7
    letterSpacing: 0px
  section-title:
    fontFamily: "Arial, Helvetica, sans-serif"
    fontSize: 12px
    fontWeight: 800
    lineHeight: 16px
    letterSpacing: -0.35px
  nav-link:
    fontFamily: "Arial, Helvetica, sans-serif"
    fontSize: 8.8px
    fontWeight: 400
    lineHeight: 1
    letterSpacing: 0px
  button:
    fontFamily: "Arial, Helvetica, sans-serif"
    fontSize: 8.5px
    fontWeight: 700
    lineHeight: 1
    letterSpacing: 0px
  product-title:
    fontFamily: "Arial, Helvetica, sans-serif"
    fontSize: 7.8px
    fontWeight: 700
    lineHeight: 1
    letterSpacing: -0.15px
  utility:
    fontFamily: "Arial, Helvetica, sans-serif"
    fontSize: 7.2px
    fontWeight: 400
    lineHeight: 1.25
    letterSpacing: 0px
  dialog-title:
    fontFamily: "Arial, Helvetica, sans-serif"
    fontSize: 22px
    fontWeight: 800
    lineHeight: 1.18
    letterSpacing: -0.5px
  dialog-body:
    fontFamily: "Arial, Helvetica, sans-serif"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: 0px
  dialog-action:
    fontFamily: "Arial, Helvetica, sans-serif"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 1
    letterSpacing: 0px
  detail-title:
    fontFamily: "Arial, Helvetica, sans-serif"
    fontSize: 48px
    fontWeight: 800
    lineHeight: 1.04
    letterSpacing: -2px
  detail-body:
    fontFamily: "Arial, Helvetica, sans-serif"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: 0px
  detail-price:
    fontFamily: "Arial, Helvetica, sans-serif"
    fontSize: 30px
    fontWeight: 800
    lineHeight: 1
    letterSpacing: -0.8px
rounded:
  none: 0px
  button: 3px
  small: 4px
  card: 7px
  mobile-card: 9px
  full: 9999px
spacing:
  micro: 2px
  xs: 4px
  sm: 6px
  md: 8px
  lg: 10px
  xl: 12px
  base: 16px
  section-gap: 24px
  desktop-gutter: 36px
  mobile-gutter: 18px
  announcement-height: 30px
  header-height: 50px
  button-height: 29px
  dialog-padding: 24px
  dialog-action-height: 44px
  detail-control-height: 48px
  detail-section-gap: 64px
components:
  announcement:
    backgroundColor: "{colors.chrome}"
    textColor: "{colors.on-primary}"
    height: "{spacing.announcement-height}"
  header:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    height: "{spacing.header-height}"
  hero:
    backgroundColor: "{colors.hero}"
    textColor: "{colors.ink}"
    typography: "{typography.hero-display}"
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.button}"
    rounded: "{rounded.button}"
    height: "{spacing.button-height}"
  button-secondary:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    borderColor: "{colors.border}"
    typography: "{typography.button}"
    rounded: "{rounded.button}"
    height: "{spacing.button-height}"
  category-card:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
  product-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
  seller-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
  promo-sale:
    backgroundColor: "{colors.sale-start}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.card}"
  promo-collection:
    backgroundColor: "{colors.collection}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.card}"
  benefit-strip:
    backgroundColor: "{colors.hero}"
    textColor: "{colors.ink}"
  dialog-backdrop:
    backgroundColor: "{colors.overlay}"
  dialog:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.dialog-body}"
    rounded: "{rounded.card}"
    padding: "{spacing.dialog-padding}"
    width: 440px
  product-gallery:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.card}"
  quantity-selector:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    borderColor: "{colors.border}"
    rounded: "{rounded.button}"
    height: "{spacing.detail-control-height}"
  purchase-action:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.button}"
    height: "{spacing.detail-control-height}"
---

## Overview

NovaTrend is a compact storefront, reconstructed from the [supplied Pinterest reference](https://www.pinterest.com/pin/1102537552559905204/) at **736 × 1307 px**. The visual hierarchy is deliberate: a slim black offer strip, a white utility header, a large fashion photograph beside a heavy headline, then tight rows of products and trust signals. Orange marks the brand wordmark, active navigation, sale labels, and primary actions. Most other chrome stays neutral so the merchandise photographs carry the color.

This file describes the **NovaTrend storefront** in `index.html` and `style.css`, which is also mirrored into the Next.js homepage through `reference/sync-next.mjs`. It also specifies the product detail page at `/products/wireless-headphone` and its new commerce controls. The original image is `reference/pinterest-original.jpg`; use it only for photographic regions of the screenshot reconstruction. Keep text, badges, buttons, labels, and controls as HTML/CSS so they remain editable and interactive. Values below document the homepage screenshot target, including intentionally small type at 736 px, and the readable additions for the product detail page.

## Colors

### Brand and actions

- `{colors.accent}` is the sole action orange. Use it for the "Trend" wordmark, active navigation underline, main CTA, sale badges, and pressed favorites. Pair it with `{colors.on-accent}`. The `primary` and `on-primary` keys are equivalent aliases for tools that expect those names.
- `{colors.rating}` is the warmer orange reserved for rating stars. `{colors.bestseller}` is the amber bestseller pill; these support product metadata rather than competing with the primary CTA.

### Neutrals and surfaces

- `{colors.canvas}` is the page and header. `{colors.hero}` is the pale hero and bottom benefit strip. `{colors.surface}` and `{colors.surface-soft}` distinguish merchandise tiles and category caption plates with small tonal shifts. The `card` and `caption` keys are equivalent aliases.
- `{colors.ink}` carries headlines and prices; `{colors.body}` carries the hero description; `{colors.muted}` carries helper text. `{colors.chrome}` is used for the offer strip, icon cart buttons, and dark seller actions. `{colors.border}` is a quiet rule for secondary buttons and separators.
- The sale banner runs from `{colors.sale-start}` through `{colors.sale-middle}` to `{colors.sale-end}`. The adjacent collection banner uses `{colors.collection}` to give the two promotions distinct weight.

## Typography

Use Arial with Helvetica and generic sans-serif fallbacks. The page is a screenshot-scale retail layout, so type is deliberately dense at the 736 px target. Maintain the hierarchy when adapting the design; do not enlarge every label independently.

| Role | Token | Current use |
| --- | --- | --- |
| Brand | `{typography.brand}` | Two-tone NovaTrend wordmark; orange only on "Trend". |
| Hero display | `{typography.hero-display}` | Two-line main headline. At desktop width it is horizontally tightened to 90% to clear the floating product card. |
| Hero body | `{typography.hero-body}` | Short editorial description below the headline. |
| Section title | `{typography.section-title}` | Categories, new arrivals, and best sellers headings. |
| Navigation | `{typography.nav-link}` | Compact horizontal header links. |
| CTA | `{typography.button}` | Primary and secondary hero buttons. |
| Product title | `{typography.product-title}` | Arrival card names. |
| Utility | `{typography.utility}` | Service captions, rating counts, and micro labels; exact sizes vary slightly by component. |

Use heavy weight for the hero and section headings, regular weight for descriptions, and bold for product names and prices. Orange eyebrow text is small, uppercase, and separated from the hero headline by a short gap. On mobile, the latest CSS rules raise the section heading to 18 px, navigation to 12 px, product names to 11 px, and hero body to 14 px; the hero headline uses `clamp(29px, 9.2vw, 36px)`.

The Dialog is a new reusable component rather than a pixel recreation from the screenshot. Its title, body, and action tokens use readable UI sizes (`{typography.dialog-title}`, `{typography.dialog-body}`, and `{typography.dialog-action}`) while retaining the same Arial family, heavy heading, and compact retail tone.

The product detail page extends that readable scale. Use `{typography.detail-title}` for the product name, `{typography.detail-price}` for the price, and `{typography.detail-body}` for explanatory copy. Reduce the title to 36 px on narrow screens while preserving its weight and tight tracking.

## Layout

### Screenshot geometry

At 736 px wide, the composition is full width. The offer strip is 30 px tall, navigation is 50 px, hero is 373 px, and the service strip is 65 px. Content after the service strip uses `{spacing.desktop-gutter}` on each side. The category row begins near y = 532 px, arrivals near 703 px, best sellers near 912 px, promotions near 1084 px, and benefits near 1226 px. These coordinates are visual acceptance targets, not reusable spacing tokens.

Category cards use a 100 px desktop basis with 12 px gaps. Arrival cards use a 101 px basis and 11 px gaps. Seller cards begin with a 218 px featured card, followed by 211 px cards with 12 px gaps. The lists scroll horizontally when their content overflows. Two promotion banners share a two-column row with a 12 px gutter.

The spacing scale ranges from `{spacing.micro}` through `{spacing.base}` for internal gaps and control padding. Use `{spacing.section-gap}` as the approximate separation between product sections; use `{spacing.desktop-gutter}` for content alignment. The hero and navigation use their own tighter alignment rules to match the reference.

### Responsive behavior

- **641–736 px:** Preserve the desktop composition while reducing horizontal padding and navigation gaps below 700 px. The desktop screenshot target is 736 px.
- **640 px and below:** Use a two-row header with horizontally scrollable navigation. The hero grows to 640 px, with text above the photo. Service and benefit strips become two columns. Category, arrival, and seller cards grow and remain horizontal rails. Promotions stack into a single column. Content gutters use `{spacing.mobile-gutter}`.
- **390 px and below:** Keep the two-column support rows while tightening their type and gaps. The hero heading remains clamped to avoid overlap.
- **Above 736 px:** The current screenshot reconstruction scales the 736 px composition with CSS `zoom`. Treat this as an implementation detail for visual matching; a new wide layout would need its own design decision.

The Dialog caps at 440 px wide and keeps at least 16 px between its edge and the viewport. Its content uses `{spacing.dialog-padding}` on desktop and 20 px on narrow screens. Dialog actions are at least `{spacing.dialog-action-height}` high so they remain easy to tap.

The product detail page uses a two-column gallery and purchase layout on wide screens, with a roughly 64 px gutter. On narrow screens, stack the gallery above the purchase panel. Quantity and purchase controls use `{spacing.detail-control-height}`; separate the main product content from the detail section by `{spacing.detail-section-gap}`. Do not scale the screenshot's 736 px canvas on this new page.

## Elevation & Depth

Keep the page mostly flat. Header and category shadows are barely visible; section boundaries come mainly from whitespace, pale surfaces, and thin borders. Only the four floating hero product cards receive a clear soft shadow (`0 8px 20px #0000000d`) so they read above the model photograph. Rail arrows and the search popover may use a stronger utility shadow to remain discoverable.

The Dialog is the highest surface: a white panel over `{colors.overlay}` with a soft `0 18px 56px rgba(0, 0, 0, 0.18)` shadow. Keep the overlay dark enough to separate it from merchandise without introducing a new brand color.

## Shapes

Cards and banners are compact rounded rectangles, generally `{rounded.card}` on desktop and `{rounded.mobile-card}` on mobile. Hero buttons use `{rounded.button}`, not pill shapes. Small badges use `{rounded.button}` or `{rounded.small}`; circular icon controls and avatars use `{rounded.full}`. Avoid adding large radii, thick outlines, or decorative borders that would soften the crisp product grid.

The Dialog panel uses `{rounded.card}`; its close control is circular via `{rounded.full}`. Dialog actions reuse the compact `{rounded.button}` corners.

## Components

**`announcement`** — A `{colors.chrome}` full-width strip with centered white offer messages and thin separators. At mobile width, only the first message remains.

**`header`** — White `{colors.canvas}` bar with a two-tone wordmark, slim text links, and outline icons. The active link is orange with a short underline. Search opens a small white popover; the cart uses an orange count badge.

**`hero`** — Pale `{colors.hero}` editorial panel. Headline and CTAs sit on the left; the model photo and four small floating product cards occupy the right at the desktop target. Preserve the photo as a crop and render the product-card text and prices separately.

**`button-primary`** — `{colors.primary}` fill with white bold text, 29 px desktop height, and `{rounded.button}` corners. Used for the primary shopping action.

**`button-secondary`** — White fill, `{colors.border}` hairline, dark bold text, and the same size and radius as the primary action. Used for exploration actions.

**`category-card`** — Photo above a `{colors.caption}` label plate with category name, "Shop Now" text, and a small arrow. Keep the photo crop dominant; use `{rounded.card}` corners.

**`product-card`** — Light `{colors.surface}` arrival tile with a photo region, top sale/new badge, favorite control, name, price, star rating, and circular black cart button. The heart is a real pressed-state control and the cart button updates the count.

**`seller-card`** — Wider horizontal `{colors.surface}` tile: large left photo, amber `{colors.bestseller}` tag, compact right metadata, black Quick Add button, and white mini cart control.

**`promo-sale`** — Coral gradient promotion with white copy, a small countdown, and a white action button. Photograph occupies the right side.

**`promo-collection`** — Near-black collection banner with white copy and action. Photograph occupies the right side; place it beside the coral promotion on desktop.

**`benefit-strip`** — Pale `{colors.hero}` closing row with four outline icons and two-line trust labels. It wraps to two columns on mobile.

**`dialog-backdrop`** — `{colors.overlay}` scrim behind a modal. It dims the storefront and closes the Dialog when clicked outside the panel.

**`dialog`** — A white `{colors.canvas}` panel, 440 px maximum width, `{spacing.dialog-padding}` inset, `{rounded.card}` corners, and `{typography.dialog-body}` copy. Use `{typography.dialog-title}` for the heading and `{typography.dialog-action}` for buttons. The primary action uses `{colors.accent}` with white text; the secondary action has a white surface and `{colors.border}` outline. Include a close control, Escape handling, focus containment, and focus return to the trigger. Use the native dialog element for those modal behaviors. On narrow screens it stays within 16 px side gutters and its actions stack.

**`product-gallery`** — A quiet `{colors.surface}` image panel with `{rounded.card}` corners and small thumbnail controls beneath it. Keep the product large, use real photographs, and mark the selected thumbnail with `{colors.accent}`. Thumbnail buttons need descriptive labels and a pressed state.

**`quantity-selector`** — Three-part stepper with a minus button, current value, and plus button. Use `{colors.border}` as a thin outline, `{rounded.button}` corners, and `{spacing.detail-control-height}` height. The value stays between 1 and 10; disabled end controls remain visible. Give the control an accessible quantity label.

**`purchase-action`** — Full-width `{colors.accent}` button with white bold text and `{rounded.button}` corners at `{spacing.detail-control-height}`. Pair it with a quieter save action. Adding an item opens the existing Dialog component for confirmation and updates the local bag count.

## Do's and Don'ts

- Do preserve the white, near-black, orange hierarchy and dense image-led shopping rhythm.
- Do use semantic links and buttons for actions. Search, favorite toggles, cart count, and arrival arrows are interactive in the current implementation.
- Do crop the supplied image only for photographic content; cover any baked-in text or control marks before layering live HTML over it.
- Do compare changes at the 736 × 1307 px target and at a narrow mobile viewport.
- Do keep Dialog copy short, give it a visible title, and allow closing with its close button, Escape, or the backdrop. Keep keyboard focus inside while open and return it to the trigger on close.
- Don't introduce a dark page theme, large decorative gradients, or heavy card shadows. The dark collection banner and coral sale banner are deliberate exceptions.
- Don't treat the screenshot's tiny desktop labels as a general accessibility scale for unrelated screens; this file records a specific visual reconstruction.

The document structure follows the [Google Labs DESIGN.md format](https://github.com/google-labs-code/design.md/blob/main/docs/spec.md) and the [DESIGN.md rationale](https://getdesign.md/what-is-design-md). The supplied [Stitch instructions page](https://stitch.withgoogle.com/docs/design-md/get-instructions) is JavaScript-rendered, so the public Google Labs specification provides the parseable format reference.
