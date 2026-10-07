import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const referenceDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(referenceDir, "..");

const html = readFileSync(join(root, "index.html"), "utf8");
const css = readFileSync(join(root, "style.css"), "utf8");
const js = readFileSync(join(root, "script.js"), "utf8");
const image = readFileSync(join(referenceDir, "pinterest-original.jpg"));
const imageData = `data:image/jpeg;base64,${image.toString("base64")}`;

const stylesheet = '<link rel="stylesheet" href="style.css" />';
const script = '<script src="script.js" defer></script>';

if (!html.includes(stylesheet) || !html.includes(script)) {
  throw new Error("Expected stylesheet and script tags are missing from index.html");
}
if (!css.includes("reference/pinterest-original.jpg")) {
  throw new Error("Expected reference image path is missing from style.css");
}

const standalone = html
  .replace(stylesheet, `<style>\n${css.replaceAll("reference/pinterest-original.jpg", imageData)}\n</style>`)
  .replace(script, "")
  .replace("</body>", `<script>\n${js}\n</script>\n  </body>`);

writeFileSync(join(referenceDir, "standalone.html"), standalone, "utf8");
console.log("Created reference/standalone.html");
