---
name: gherkin-acceptance-criteria
description: Write deterministic, observable Gherkin acceptance criteria from user stories.
---

# Gherkin acceptance criteria

1. Identify the actor, preconditions, trigger, and observable result.
2. Cover the primary success path and meaningful negative/edge paths.
3. Keep each scenario focused on one behavior and avoid implementation details.
4. State what must remain unchanged after a failure or cancellation.
5. Link scenarios to stable requirement IDs.

Ask the user about behavior-changing ambiguity instead of inventing policy.
Review that every `Then` can be verified by a test or observable product outcome.
