import Database from "better-sqlite3";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { createServer } from "node:net";
import { isAbsolute, join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const root = process.cwd();
const configuredPath = process.env.NOVATREND_DB_PATH;
if (configuredPath && !isAbsolute(configuredPath)) {
  throw new Error("NOVATREND_DB_PATH must be an absolute path.");
}
const databasePath = configuredPath || join(root, "data", "storefront.sqlite");

function availablePort() {
  return new Promise((resolve, reject) => {
    const listener = createServer();
    listener.once("error", reject);
    listener.listen(0, "127.0.0.1", () => {
      const address = listener.address();
      if (!address || typeof address === "string") return reject(new Error("Could not find a local port."));
      listener.close(() => resolve(address.port));
    });
  });
}

async function main() {
  const port = await availablePort();
  const server = spawn(process.execPath, [
    join(root, "node_modules", "next", "dist", "bin", "next"),
    "start", "--hostname", "127.0.0.1", "--port", String(port),
  ], {
    cwd: root,
    env: { ...process.env, NODE_ENV: "production", NOVATREND_DB_PATH: databasePath },
    stdio: "pipe",
  });
  let output = "";
  server.stdout.on("data", (chunk) => { output += chunk.toString(); });
  server.stderr.on("data", (chunk) => { output += chunk.toString(); });

  try {
    const deadline = Date.now() + 45_000;
    let seeded = false;
    while (Date.now() < deadline) {
      if (server.exitCode !== null || server.signalCode !== null) throw new Error(`Next.js exited during startup:\n${output}`);
      try {
        const response = await fetch(`http://127.0.0.1:${port}/api/storefront`, {
          signal: AbortSignal.timeout(1500),
        });
        if (!response.ok) throw new Error(`Storefront returned HTTP ${response.status}: ${await response.text()}`);
        seeded = true;
        break;
      } catch (error) {
        if (error instanceof Error && error.message.startsWith("Storefront returned")) throw error;
        await delay(200);
      }
    }
    if (!seeded) throw new Error(`Next.js did not start within 45 seconds:\n${output}`);
    if (!existsSync(databasePath)) throw new Error(`SQLite file was not created: ${databasePath}`);

    const db = new Database(databasePath, { readonly: true, fileMustExist: true });
    try {
      const count = (table) => db.prepare(`SELECT COUNT(*) AS total FROM ${table}`).get().total;
      const categories = count("categories");
      const products = count("products");
      const collections = count("collections");
      const content = count("storefront_content");
      if (!categories || !products || !collections || !content || db.pragma("foreign_key_check").length) {
        throw new Error("The SQLite seed is incomplete or has invalid foreign keys.");
      }
      console.log(`SQLite ready: ${databasePath}`);
      console.log(`Seed data: ${categories} categories, ${products} products, ${collections} collection links, ${content} content entries.`);
    } finally {
      db.close();
    }
  } finally {
    if (server.exitCode === null && server.signalCode === null) {
      const exited = new Promise((resolve) => server.once("exit", resolve));
      server.kill();
      await Promise.race([exited, delay(5000)]);
      if (server.exitCode === null && server.signalCode === null) server.kill("SIGKILL");
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
