import { existsSync, rmSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const resultsPath = join(root, "test-results", "backend-results.json");
if (existsSync(resultsPath)) rmSync(resultsPath);

function run(modulePath, args) {
  const result = spawnSync(process.execPath, [join(root, modulePath), ...args], { cwd: root, stdio: "inherit" });
  if (result.error) throw result.error;
  return result.status ?? 1;
}

const build = run("node_modules/next/dist/bin/next", ["build"]);
if (build !== 0) process.exit(build);
const tests = run("node_modules/vitest/vitest.mjs", ["run", "--config", "vitest.config.ts"]);
if (existsSync(resultsPath)) run("scripts/generate-backend-report.mjs", []);
process.exit(tests);
