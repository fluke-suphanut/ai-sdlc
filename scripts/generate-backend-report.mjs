import { readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.cwd();
const result = JSON.parse(readFileSync(join(root, "test-results", "backend-results.json"), "utf8"));
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char]);
const suites = result.testResults.map((suite) => {
  const name = relative(root, suite.name).replaceAll("\\", "/");
  const kind = name.includes("/integration/") ? "Integration" : "Unit";
  return { name, kind, tests: suite.assertionResults };
});
const totals = Object.fromEntries(["Unit", "Integration"].map((kind) => {
  const tests = suites.filter((suite) => suite.kind === kind).flatMap((suite) => suite.tests);
  return [kind, { total: tests.length, passed: tests.filter((test) => test.status === "passed").length }];
}));
const generated = new Date().toISOString();
const cards = suites.map((suite) => `
  <section class="suite">
    <div class="suite-heading"><span class="tag">${suite.kind}</span><h2>${escapeHtml(suite.name)}</h2></div>
    <ul>${suite.tests.map((test) => `<li><span class="${test.status === "passed" ? "pass" : "fail"}">${escapeHtml(test.status.toUpperCase())}</span><span>${escapeHtml(test.fullName.trim())}</span><span class="duration">${Math.round(test.duration ?? 0)} ms</span>${test.failureMessages?.length ? `<pre>${escapeHtml(test.failureMessages.join("\n"))}</pre>` : ""}</li>`).join("")}</ul>
  </section>`).join("");
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Backend testing report — NovaTrend</title>
<style>
  :root{color-scheme:light;font-family:Inter,system-ui,sans-serif;color:#1d2430;background:#f5f7fb}*{box-sizing:border-box}body{margin:0}main{max-width:1024px;margin:auto;padding:48px 24px 80px}h1{font-size:2.25rem;margin:0 0 8px}p{color:#576174;line-height:1.55}.meta{margin-bottom:32px}.summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin:32px 0}.summary article,.suite{background:white;border:1px solid #e3e7ee;border-radius:16px;box-shadow:0 4px 18px #172c4610}.summary article{padding:22px}.summary strong{display:block;font-size:2rem;color:#163b31}.summary span{color:#576174}.suite{margin:18px 0;padding:24px}.suite-heading{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.suite h2{font-size:1rem;margin:0;overflow-wrap:anywhere}.tag{background:#e6ecff;color:#364c9f;border-radius:999px;padding:5px 10px;font-size:.8rem;font-weight:700}ul{list-style:none;margin:16px 0 0;padding:0}li{display:grid;grid-template-columns:74px 1fr auto;gap:12px;padding:12px 0;border-top:1px solid #edf0f4;align-items:start;font-size:.92rem}li pre{grid-column:2 / -1;white-space:pre-wrap;overflow-wrap:anywhere;background:#fff2f2;padding:12px;border-radius:8px}.pass{color:#137047;font-weight:700}.fail{color:#b33a3a;font-weight:700}.duration{color:#7a8392;white-space:nowrap}footer{margin-top:24px;font-size:.85rem;color:#7a8392}@media(max-width:600px){.summary{grid-template-columns:1fr}li{grid-template-columns:70px 1fr}.duration{grid-column:2}}
</style></head><body><main>
<h1>Backend testing report</h1>
<p class="meta">NovaTrend API · Generated ${escapeHtml(generated)} · Unit tests cover pure catalog rules; integration tests send HTTP requests to a Next server using a dedicated SQLite database.</p>
<div class="summary"><article><strong>${result.numPassedTests}/${result.numTotalTests}</strong><span>Passed tests</span></article><article><strong>${totals.Unit.passed}/${totals.Unit.total}</strong><span>Unit tests</span></article><article><strong>${totals.Integration.passed}/${totals.Integration.total}</strong><span>Integration tests</span></article></div>
${cards}
<footer>Source: Vitest JSON reporter. This report records test results; it does not claim code coverage.</footer>
</main></body></html>`;
writeFileSync(join(root, "public", "testing-report.html"), html);
console.log(`Wrote public/testing-report.html (${result.numPassedTests}/${result.numTotalTests} passed)`);
