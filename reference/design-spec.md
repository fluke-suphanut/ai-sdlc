# NovaTrend screenshot reconstruction

Source: https://www.pinterest.com/pin/1102537552559905204/
Reference image: `pinterest-original.jpg` (736 × 1307 px)
Target comparison viewport: 736 × 1307 px, browser zoom 100%.

## Page structure

| Region | Reference bounds (x, y, width, height) | Content |
| --- | --- | --- |
| Announcement strip | 0, 0, 736, 30 | Black background; three centered short shipping/sale/deal messages, separated by thin dividers. |
| Main navigation | 0, 30, 736, 50 | NovaTrend logo at x≈27; centered horizontal links; search, favorite, account, cart icons at right. |
| Hero | 0, 80, 736, 373 | Warm white background. Left heading, description, two CTAs, avatars/trust line. Right model on orange chair with four floating product cards. |
| Service strip | 0, 453, 736, 65 | Four columns: free shipping, secure payments, easy returns, support. |
| Categories | 36, 532, 665, 148 | Section heading, view-all link, six image cards and bottom labels. |
| New arrivals | 36, 703, 665, 185 | Section heading, view-all link, six product cards. |
| Best sellers | 36, 912, 665, 160 | Section heading, view-all link, three wide horizontal product cards. |
| Promotions | 36, 1084, 664, 123 | Two equal banners: coral flash sale and black summer collection. |
| Bottom benefits | 36, 1226, 664, 66 | Four light gray trust items. |

## Visual tokens

- Main canvas: white to #fafafa. Text: near black #111. Secondary text: #6f6f6f.
- Accent: vivid orange #f44713; black header and controls; subtle gray card backgrounds #f7f7f7.
- Typography: modern sans serif similar to Arial/Inter. Hero heading is heavy, ≈35 px at reference width; section titles ≈12 px; product labels ≈8–9 px.
- Corners: 6–9 px cards and banners; minimal borders; soft shadows on floating hero cards.
- Horizontal page padding at reference width: 36 px for content sections. Section gaps: approximately 22–26 px.
- Product imagery is cropped from the supplied Pinterest screenshot. Build layout, text, labels, controls, and interactions as HTML/CSS; use the image only for the photographic portions.

## Interaction and responsive behavior

- Search icon opens a small search field; category links and buttons jump to sections.
- Cart buttons increment the cart badge; heart buttons toggle `aria-pressed` and visual state.
- Product rail arrows scroll the arrival cards horizontally.
- At widths below 640 px, navigation compresses, category and product rails scroll horizontally, benefit rows wrap into two columns, and promotional banners stack.

## Acceptance check

1. `index.html` must open locally with `style.css`, `script.js`, and `reference/pinterest-original.jpg` beside it in this directory tree.
2. `reference/standalone.html` must contain all CSS, JS, and source imagery inline so it opens as a single file.
3. Capture the rendered page at 736 × 1307 px and compare against the reference. Tune section heights, spacing, type sizes, crop offsets, and colors in that order.
