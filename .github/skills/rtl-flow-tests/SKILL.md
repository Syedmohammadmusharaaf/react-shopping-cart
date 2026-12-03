---
name: rtl-flow-tests
description: Test React user flows through accessible roles, labels, and observable state.
---

# React Testing Library flow tests

1. Render through the application's normal providers and use user-visible
   interactions.
2. Prefer `getByRole`, `getByLabelText`, and visible status assertions.
3. Cover a successful path and important failure/cancel/retry behavior.
4. Assert resulting state at the owning boundary, not only a callback when the
   full integration is available.
5. Keep tests deterministic; control dates and avoid network dependencies.
6. Never snapshot or log real payment or personal data.

Run the focused test first, then the project suite after implementation.
