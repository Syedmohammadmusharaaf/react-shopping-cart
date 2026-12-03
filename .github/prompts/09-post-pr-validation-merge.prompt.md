---
mode: 'agent'
description: 'Validate an open pull request and request approval before merging.'
---

# Phase 9 — Post-PR validation and merge

Validate the specified live PR without merging it. Confirm repository, PR
number, head/base branches and SHAs, open state, mergeability, required GitHub
checks, commit statuses, reviews, review comments, and current local
test/build/lint evidence. Distinguish missing checks from passing checks and
record known baseline failures and explicit waivers.

Produce a validation report with evidence, blockers, and a clear PASS/BLOCKED
verdict. If any required check/review is missing or failing, stop and request
resolution. If validation passes, present the exact PR and target branch to the
user and wait for explicit approval to merge.

Never infer merge approval from PR-creation approval, general phase approval,
silence, or a mergeable GitHub status. After the user approves, merge only the
named PR, verify GitHub reports it merged, verify the target branch contains
the merge commit, and record the result. Do not delete or clean up files in
this phase.
