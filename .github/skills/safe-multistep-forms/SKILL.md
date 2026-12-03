---
name: safe-multistep-forms
description: Implement accessible, validated multi-step forms without losing intended state.
---

# Safe multi-step forms

- Keep step and field state in one clear orchestrator.
- Validate the current step before advancing; associate errors with inputs.
- On invalid submission, announce the error and focus the first invalid field.
- Preserve state across navigation only when the approved UX requires it.
- Guard final submission synchronously against duplicate activation.
- Keep sensitive fields transient and clear them on completion or abandonment.
- Verify keyboard navigation, focus after step changes, narrow layouts, and
  cancellation behavior.
