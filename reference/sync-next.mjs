import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(join(root, "index.html"), "utf8");
const body = html.match(/<body>([\s\S]*?)<\/body>/)?.[1];

if (!body) throw new Error("Could not find the static page body");

const jsx = body
  .replace(/\bclass=/g, "className=")
  .replace(/\bfor=/g, "htmlFor=");

writeFileSync(
  join(root, "app", "page.tsx"),
  `"use client";\n\nimport { useEffect } from "react";\nimport { initNovaInteractions } from "./nova-interactions";\n\nexport default function Home() {\n  useEffect(() => initNovaInteractions(), []);\n\n  return (\n    <div className="nova-page">${jsx}\n    </div>\n  );\n}\n`,
  "utf8",
);

const css = readFileSync(join(root, "style.css"), "utf8");
writeFileSync(
  join(root, "app", "nova.css"),
  css.replaceAll('reference/pinterest-original.jpg', '/reference/pinterest-original.jpg'),
  "utf8",
);

const publicReference = join(root, "public", "reference");
mkdirSync(publicReference, { recursive: true });
copyFileSync(
  join(root, "reference", "pinterest-original.jpg"),
  join(publicReference, "pinterest-original.jpg"),
);

console.log("Synced NovaTrend markup, styles, and image into the Next.js app");
