const { readFileSync } = require("node:fs");

function words(segment) {
  return segment
    .split(/\s+/)
    .map((word) => word.replace(/^["'`]+|["'`]+$/g, ""))
    .filter(Boolean);
}

function executable(word) {
  return word.split(/[\\/]/).at(-1).toLowerCase();
}

function blockedReason(command) {
  if (typeof command !== "string") {
    return "Blocked: the hook could not read the proposed shell command.";
  }

  // Scan each shell command segment. Quoted nested commands remain visible so
  // `bash -c 'rm -rf ...'` and similar wrappers cannot skip this check.
  for (const segment of command.split(/[;&|\r\n]+/)) {
    const tokens = words(segment);

    for (let index = 0; index < tokens.length; index += 1) {
      const name = executable(tokens[index]);

      if (name === "rm" || name === "rm.exe") {
        const flags = tokens.slice(index + 1).filter((token) => token.startsWith("-"));
        const shortFlags = flags
          .filter((flag) => /^-[^-]/.test(flag))
          .map((flag) => flag.slice(1))
          .join("");
        const recursive = /[rR]/.test(shortFlags) || flags.includes("--recursive");
        const force = shortFlags.includes("f") || flags.includes("--force");
        if (recursive && force) {
          return "Blocked: recursive forced deletion (rm -rf) is prohibited.";
        }
      }

      if (name === "git" || name === "git.exe") {
        const pushIndex = tokens.findIndex(
          (token, candidate) => candidate > index && token === "push",
        );
        if (
          pushIndex !== -1 &&
          tokens.slice(pushIndex + 1).some((token) =>
            token === "-f" ||
            /^--force(?:-with-lease|-if-includes)?(?:=.*)?$/.test(token) ||
            /^\+[^+\s]/.test(token),
          )
        ) {
          return "Blocked: force pushing with git is prohibited.";
        }
      }
    }
  }

  return null;
}

function run(vendor) {
  let reason;

  try {
    const input = JSON.parse(readFileSync(0, "utf8"));
    const command = vendor === "antigravity"
      ? input?.toolCall?.args?.CommandLine
      : input?.tool_input?.command ?? input?.tool_input?.cmd;
    reason = blockedReason(command);
  } catch {
    reason = "Blocked: the hook received invalid tool input.";
  }

  if (vendor === "antigravity") {
    process.stdout.write(JSON.stringify({
      decision: reason ? "deny" : "allow",
      ...(reason ? { reason } : {}),
    }));
    return;
  }

  if (reason) {
    process.stderr.write(`${reason}\n`);
    process.exitCode = 2;
  }
}

module.exports = { blockedReason, run };

if (require.main === module) {
  run(process.argv[2]);
}
