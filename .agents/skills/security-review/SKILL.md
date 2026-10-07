---
name: security-review
description: Review this repository for exploitable security issues in code, configuration, dependencies, and development hooks. Use for $security-review, /security-review, or an explicit request for a security audit; report findings without changing code unless fixes are requested.
---

# Security review for NovaTrend

Review the current working tree, including untracked source files. Use the scope of [Claude Code's automated security review](https://support.claude.com/en/articles/11932705-automated-security-reviews-in-claude-code) as a checklist, but perform the analysis with Codex tools. Do not claim to have run Claude Code's `/security-review` command.

1. Read `AGENTS.md` and map the live attack surface: Next.js routes, browser code, SQLite access, static pages, build scripts, agent hooks, and the dependency lockfile. Distinguish implemented routes from proposals in `public/swagger.json`. Use an existing Graphify graph for navigation if available, then verify every finding in source.
2. Check `git status` and `git rev-parse --verify HEAD`. Review the working tree against `HEAD` when it exists. If no commit exists, inspect the files directly. Never stage or commit merely to make a review possible. Preserve unrelated changes.
3. Trace untrusted input to sensitive operations: SQL construction, HTML or script insertion, URLs and redirects, file and process access, secrets, cookies, authorization, and state-changing requests. Test plausible failures safely, using a temporary `NOVATREND_DB_PATH` for database experiments. Do not run destructive proof-of-concept commands or print secret values.
4. Run `npm audit --json` and `npm audit --omit=dev --json` when dependencies are installed. Treat a nonzero audit exit as findings to inspect. Confirm affected installed versions, dependency paths, exploit prerequisites, and patched versions from the advisory before assigning application severity. Keep development-tool findings separate from reachable production risks. Do not apply an automatic downgrade or `npm audit fix --force` as part of a review.
5. Report only evidence-backed findings. For each, give severity, a clickable `file:line` location or advisory link, a concrete attack or failure scenario, exposure limits, and a focused correction. State what was checked and what could not be verified. A clean scan is not proof of complete security.

For a review-only request, leave source unchanged. If the user asks for fixes, read the relevant Next.js guide under `node_modules/next/dist/docs/` before editing Next.js code, add meaningful regression coverage where needed, and rerun the affected checks. Follow `AGENTS.md` verification requirements before finishing, including `npm run lint` and `npm test` with exit code 0. Report dependency audit failures separately from test failures.
