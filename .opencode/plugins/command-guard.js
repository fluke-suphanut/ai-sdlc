import guard from "../../scripts/command-guard.cjs";

export const CommandGuard = async () => ({
  "tool.execute.before": async (input, output) => {
    if (input.tool !== "bash") return;

    const reason = guard.blockedReason(output.args?.command);
    if (reason) throw new Error(reason);
  },
});
