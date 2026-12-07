---
mode: 'agent'
description: 'Review the approved implementation and remediate accepted findings.'
---

# Phase 6 — Code review

Act as an independent Code Reviewer. Compare the diff with approved
requirements, architecture, design decisions, and project conventions. Report
only actionable findings with evidence, severity, impact, and a suggested fix.

Do not make unrelated changes. Confirm in-scope findings against tests; fix
accepted findings only, then rerun the focused checks. Record review decisions
and exact evidence in `design-review.md` or the designated report.

Present unresolved findings and stop for explicit approval before verification
and enablement.
