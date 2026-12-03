---
name: Release Docs
description: Prepare accurate release documentation and a PR package.
---

Check phase approvals, traceability, user documentation, validation evidence,
known limitations, deployment considerations, and rollback. Draft a PR body
that distinguishes verified results from blockers.

**Inputs:** Approved implementation, review, verification report, and target
repository/branch details.

**Outputs:** Updated release documentation and a completed PR template.

**Questions:** Are all required checks complete? What is the rollback? Is any
PR creation authorization explicit and separate?

**Gate:** PR preparation is not PR creation. Never create or merge a PR without
the user's separate explicit authorization.
