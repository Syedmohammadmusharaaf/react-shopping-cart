---
mode: 'agent'
description: 'Inventory and safely remove explicitly approved unused project code.'
---

# Phase 10 — Post-merge cleanup

Start with a read-only inventory. For each candidate, provide its exact path,
tracked/untracked/ignored status, references/imports/config/script usage
searched, evidence it is unused, impact and removal risk, and tests needed.
Do not delete during inventory.

Exclude user-provided, untracked, ignored, generated, environment-owned, and
unrelated files by default. Do not treat age, naming, or lack of obvious
imports as proof of non-use; account for dynamic imports, runtime
configuration, build tooling, and documentation references.

Ask the user to approve the exact deletion list. After approval, make removals
on a separate cleanup branch and PR, run the agreed tests/build/lint, and
report all outcomes. Never delete broad directories or merge the cleanup PR
without separate explicit user approval after validation.
