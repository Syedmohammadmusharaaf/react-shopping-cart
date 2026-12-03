---
name: safe-code-cleanup
description: Identify unused code with evidence and remove only exact user-approved paths.
---

# Safe code cleanup

1. Inventory candidates read-only. Check imports, symbol references, dynamic
   loading, scripts, configuration, build tooling, tests, documentation, and
   runtime behavior.
2. For each candidate, report exact path, repository status, evidence of
   non-use, impact/risk, and validation plan. Uncertainty means keep it.
3. Exclude user-provided, untracked, ignored, generated, environment-owned,
   and unrelated files unless the user explicitly includes exact paths.
4. Ask the user to approve the exact deletion list before editing. Never
   delete a directory recursively or infer approval from a broad cleanup
   request.
5. Perform approved cleanup on a separate branch/PR; run focused tests,
   build, and relevant lint. Record deletions and test evidence.
6. Obtain separate user approval before merging the cleanup PR.
