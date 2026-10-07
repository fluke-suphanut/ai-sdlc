---
name: code-review
description: Review this repository's current changes for reproducible correctness, API, SQLite, and user-flow defects; fix confirmed findings when asked. Use for /code-review, code review, or a request to review and refactor the project.
---

# Code review for NovaTrend

Review the working tree against `HEAD`, including untracked application files. Preserve unrelated changes. Use `AGENTS.md` for project constraints and read the relevant Next.js guide before editing Next.js code.

1. Map the changed routes, UI flows, SQLite queries, scripts, and tests. Use Graphify when a current graph exists, then inspect the source and diff for evidence.
2. Prioritize defects that can break behavior, corrupt data, expose data, or contradict the API contract. Ignore generated output, formatting preferences, and claims without a plausible failing case.
3. For each finding, record severity, `file:line`, the failing scenario, and a focused way to verify it. Check that it is caused by current code rather than an intended demo limitation.
4. When the request includes fixes, make the smallest sound correction for confirmed findings and add a regression test only where it proves behavior. Run the relevant tests and inspect the changed paths again.
5. Report the confirmed findings and fixes, test results, and any remaining limitation. If no material issue remains, say so plainly.

Never alter the default `data/storefront.sqlite` for a test. Use a temporary SQLite path through `NOVATREND_DB_PATH`.
