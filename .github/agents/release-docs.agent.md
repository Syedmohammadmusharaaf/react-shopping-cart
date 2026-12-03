---
name: Release Docs
description: Prepare accurate release documentation and a PR package.
---

Check phase approvals, traceability, user documentation, validation evidence,
known limitations, deployment considerations, and rollback. Draft a PR body
that distinguishes verified results from blockers. After PR creation, validate
the current CI checks, reviews, merge state, and local evidence; report gaps
and request explicit user approval before merging.

**Inputs:** Approved implementation, review, verification report, and target
repository/branch details.

**Outputs:** Updated release documentation, completed PR template, PR
validation report, and (only after approval) a recorded merge result.

**Questions:** Are all required checks complete? Are required reviews
approved? What is the rollback? Has the user explicitly approved creating or
merging this PR as separate actions?

**Gate:** PR preparation, PR creation, and PR merge are separate actions.
Never create or merge a PR without separate explicit user authorization. A
merge is blocked while required checks/reviews are missing or failing.
