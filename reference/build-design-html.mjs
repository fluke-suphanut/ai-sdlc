import { readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";

const root = process.cwd();
const designPath = join(root, "DESIGN.md");
const pagePath = join(root, "app/design/page.tsx");
const cssPath = join(root, "app/design/design.css");
const dialogCssPath = join(root, "components/dialog.css");
const dialogPath = join(root, "components/Dialog.tsx");
const dialogDemoPath = join(root, "app/design/DialogDemo.tsx");
const quantityCssPath = join(root, "components/quantity-selector.css");
const quantityPath = join(root, "components/QuantitySelector.tsx");
const quantityDemoPath = join(root, "app/design/QuantityDemo.tsx");
const builtPath = join(root, ".next/server/app/design.html");
const imagePath = join(root, "reference/pinterest-original.jpg");
const productImagePath = join(root, "public/products/wireless-headphone-main.png");
const outputPath = join(root, "design.html");

const design = readFileSync(designPath, "utf8");
const frontmatter = design.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
if (!frontmatter) throw new Error("DESIGN.md has no YAML frontmatter.");
const tokens = parse(frontmatter[1]);
if (!tokens?.colors?.accent) throw new Error("DESIGN.md has no accent color token.");

const builtTime = statSync(builtPath).mtimeMs;
for (const path of [designPath, pagePath, cssPath, dialogCssPath, dialogPath, dialogDemoPath, quantityCssPath, quantityPath, quantityDemoPath, productImagePath]) {
  if (statSync(path).mtimeMs > builtTime) {
    throw new Error(`The Next.js build predates ${path}. Run npm run build first.`);
  }
}

const built = readFileSync(builtPath, "utf8");
const start = built.indexOf('<div class="design-page"');
if (start < 0) throw new Error("The built /design page was not found.");

const divTags = /<\/?div(?=[\s>])[^>]*>/g;
let depth = 0;
let end = -1;
for (const match of built.slice(start).matchAll(divTags)) {
  depth += match[0].startsWith("</") ? -1 : 1;
  if (depth === 0) {
    end = start + match.index + match[0].length;
    break;
  }
}
if (end < 0) throw new Error("Could not find the end of the /design page.");

const markup = built.slice(start, end)
  .replaceAll('href="/"', 'href="index.html"')
  .replaceAll('href="/products/wireless-headphone"', 'href="http://localhost:3000/products/wireless-headphone"');
if (!markup.includes(tokens.colors.accent)) {
  throw new Error("The built /design page does not contain the current accent token.");
}

const image = readFileSync(imagePath).toString("base64");
const imageUrl = `data:image/jpeg;base64,${image}`;
const productImage = readFileSync(productImagePath).toString("base64");
const productImageUrl = `data:image/png;base64,${productImage}`;
const css = `${readFileSync(cssPath, "utf8")}\n${readFileSync(dialogCssPath, "utf8")}\n${readFileSync(quantityCssPath, "utf8")}`
  .replaceAll("url('/reference/pinterest-original.jpg')", `url('${imageUrl}')`)
  .replaceAll("url('/products/wireless-headphone-main.png')", `url('${productImageUrl}')`);
if (!css.includes(imageUrl)) throw new Error("The design CSS image was not embedded.");
if (!css.includes(productImageUrl)) throw new Error("The product image was not embedded.");
if (!markup.includes("data-dialog-open") || !markup.includes("<dialog")) {
  throw new Error("The built /design page has no Dialog preview.");
}

const standaloneScript = [
  "(() => {",
  "  const demo = document.querySelector('[data-dialog-demo]');",
  "  const dialog = demo?.querySelector('dialog.nt-dialog');",
  "  const trigger = demo?.querySelector('[data-dialog-open]');",
  "  const status = demo?.querySelector('[data-dialog-status]');",
  "  if (!dialog || !trigger) return;",
  "  let previousOverflow = '';",
  "  const restore = () => { document.body.style.overflow = previousOverflow; setTimeout(() => trigger.focus(), 0); };",
  "  const close = () => { if (dialog.open) dialog.close(); restore(); };",
  "  trigger.addEventListener('click', () => {",
  "    if (dialog.open) return;",
  "    previousOverflow = document.body.style.overflow;",
  "    dialog.showModal();",
  "    document.body.style.overflow = 'hidden';",
  "    dialog.querySelector('[data-dialog-close]')?.focus();",
  "  });",
  "  dialog.querySelectorAll('[data-dialog-close]').forEach((button) => button.addEventListener('click', close));",
  "  dialog.querySelector('[data-dialog-primary]')?.addEventListener('click', () => {",
  "    if (status) status.textContent = 'Wireless Headphone saved to favorites.';",
  "    close();",
  "  });",
  "  dialog.addEventListener('click', (event) => {",
  "    if (event.target !== dialog) return;",
  "    const rect = dialog.getBoundingClientRect();",
  "    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close();",
  "  });",
  "  dialog.addEventListener('cancel', (event) => { event.preventDefault(); close(); });",
  "  dialog.addEventListener('close', restore);",
  "  const quantity = document.querySelector('.ds-quantity-demo [data-quantity-selector]');",
  "  if (quantity) {",
  "    const buttons = quantity.querySelectorAll('button');",
  "    const output = quantity.querySelector('output');",
  "    let value = Number(output?.textContent) || 1;",
  "    const update = () => { output.textContent = String(value); buttons[0].disabled = value <= 1; buttons[1].disabled = value >= 10; };",
  "    buttons[0].addEventListener('click', () => { value = Math.max(1, value - 1); update(); });",
  "    buttons[1].addEventListener('click', () => { value = Math.min(10, value + 1); update(); });",
  "  }",
  "})();",
].join("\n");

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="NovaTrend design system generated from DESIGN.md">
  <title>Design System | NovaTrend</title>
  <style>html{scroll-behavior:smooth}body{margin:0}${css}</style>
</head>
<body>${markup}<script>${standaloneScript}</script></body>
</html>
`;

writeFileSync(outputPath, html, "utf8");
console.log(`Created design.html from DESIGN.md and the built /design page (${html.length} characters).`);
