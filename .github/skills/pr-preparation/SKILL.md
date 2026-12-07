---
name: pr-preparation
description: Assemble a traceable PR package with honest evidence and rollback.
---

# PR preparation

1. Confirm all required phase approvals and task/requirement traceability.
2. Summarize the change, rationale, risk, rollout, and rollback.
3. Include exact test/build/lint/browser commands and observed results.
4. List baseline failures, environmental blockers, and waived requirements.
5. Redact secrets and personal/payment data from text, logs, screenshots, and
   attachments.
6. Use `.github/pull_request_template.md`.

Preparing a PR is distinct from creating it. Require separate explicit user
authorization before any GitHub write that creates a PR.

After creation, use the `pr-validation-merge` skill for the separate
validation and merge gate. Do not treat PR creation approval as merge approval.
