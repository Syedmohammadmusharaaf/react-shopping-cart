---
name: pr-validation-merge
description: Validate an open PR, resolve gate evidence, and merge only after explicit user approval.
---

# PR validation and merge

1. Read the live PR; verify repository, number, head/base, latest SHAs, state,
   mergeability, changed files, and commit history.
2. Read required CI check runs, commit statuses, formal reviews, and review
   threads. Missing evidence is not a pass.
3. Run or verify the required local test, build, and lint commands at the
   current PR head. Report baseline failures and approved waivers separately.
4. Publish a PASS/BLOCKED report with exact evidence. Stop if required checks
   or reviews are missing or failing.
5. After successful validation, ask for explicit approval naming the PR and
   target branch. PR creation approval is not merge approval.
6. Only after approval, merge that PR and verify the merged state and target
   branch commit. Record the URL and merge commit.

Never merge based only on a clean mergeability indicator, and never delete
files as part of this phase.
