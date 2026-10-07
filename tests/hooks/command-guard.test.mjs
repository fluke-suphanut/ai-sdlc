import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import guard from "../../scripts/command-guard.cjs";
import { CommandGuard } from "../../.opencode/plugins/command-guard.js";

const root = fileURLToPath(new URL("../../", import.meta.url));
const script = join(root, "scripts", "command-guard.cjs");
const readJson = (path) => JSON.parse(readFileSync(join(root, path), "utf8"));

test("blocks destructive deletion and force push variants", () => {
  for (const command of [
    "rm -rf data",
    "rm -fr data",
    "rm -r -f data",
    "rm --recursive --force data",
    "bash -lc 'rm -rf data'",
    "npm test && rm -rf data",
    "git push --force origin main",
    "git push origin main -f",
    "git -C repo push --force-with-lease origin main",
    "git push origin +main",
  ]) {
    assert.match(guard.blockedReason(command), /^Blocked:/, command);
  }
});

test("allows ordinary shell commands", () => {
  for (const command of [
    "npm test",
    "rm -r temporary",
    "rm -f temporary",
    "git push origin main",
    "git status && git push origin main",
  ]) {
    assert.equal(guard.blockedReason(command), null, command);
  }
});

test("Claude and Codex hook payloads block before execution", () => {
  for (const vendor of ["claude", "codex"]) {
    const denied = spawnSync(process.execPath, [script, vendor], {
      input: JSON.stringify({ tool_name: "Bash", tool_input: { command: "rm -rf data" } }),
      encoding: "utf8",
    });
    assert.equal(denied.status, 2);
    assert.match(denied.stderr, /Blocked:/);

    const allowed = spawnSync(process.execPath, [script, vendor], {
      input: JSON.stringify({ tool_name: "Bash", tool_input: { command: "npm test" } }),
      encoding: "utf8",
    });
    assert.equal(allowed.status, 0);
    assert.equal(allowed.stdout, "");
  }
});

test("Antigravity hook returns a deny decision", () => {
  const payload = (command) => JSON.stringify({
    toolCall: { name: "run_command", args: { CommandLine: command } },
  });
  const denied = spawnSync(process.execPath, [script, "antigravity"], {
    input: payload("git push --force"),
    encoding: "utf8",
  });
  assert.equal(denied.status, 0);
  assert.equal(JSON.parse(denied.stdout).decision, "deny");

  const allowed = spawnSync(process.execPath, [script, "antigravity"], {
    input: payload("git status"),
    encoding: "utf8",
  });
  assert.equal(JSON.parse(allowed.stdout).decision, "allow");
});

test("OpenCode plugin rejects dangerous bash calls", async () => {
  const plugin = await CommandGuard();
  const before = plugin["tool.execute.before"];
  await assert.rejects(
    before({ tool: "bash" }, { args: { command: "git push -f" } }),
    /Blocked:/,
  );
  await assert.doesNotReject(
    before({ tool: "bash" }, { args: { command: "git status" } }),
  );
});

test("repository hook configs point to the shared guard", () => {
  const claude = readJson(".claude/settings.json");
  const codex = readJson(".codex/hooks.json");
  const antigravity = readJson(".agents/hooks.json");
  assert.equal(claude.hooks.PreToolUse[0].matcher, "Bash|PowerShell");
  assert.equal(claude.hooks.PreToolUse[0].hooks[0].args[1], "claude");
  assert.equal(codex.hooks.PreToolUse[0].matcher, "Bash");
  assert.match(codex.hooks.PreToolUse[0].hooks[0].command, /command-guard\.cjs/);
  assert.equal(antigravity["dangerous-command-guard"].PreToolUse[0].matcher, "run_command");
  assert.match(antigravity["dangerous-command-guard"].PreToolUse[0].hooks[0].command, /command-guard\.cjs/);
});

test("Codex and Antigravity configured launchers work from a subdirectory", () => {
  const configured = [
    [".codex/hooks.json", (config) => config.hooks.PreToolUse[0].hooks[0].command, "codex"],
    [".agents/hooks.json", (config) => config["dangerous-command-guard"].PreToolUse[0].hooks[0].command, "antigravity"],
  ];

  for (const [path, getCommand, vendor] of configured) {
    const payload = vendor === "antigravity"
      ? { toolCall: { name: "run_command", args: { CommandLine: "git push --force" } } }
      : { tool_name: "Bash", tool_input: { command: "git push --force" } };
    const result = spawnSync(getCommand(readJson(path)), {
      shell: true,
      cwd: join(root, "app"),
      input: JSON.stringify(payload),
      encoding: "utf8",
    });
    assert.equal(result.status, vendor === "antigravity" ? 0 : 2, result.stderr);
    if (vendor === "antigravity") {
      assert.equal(JSON.parse(result.stdout).decision, "deny");
    } else {
      assert.match(result.stderr, /Blocked:/);
    }
  }
});
