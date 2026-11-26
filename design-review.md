# Design Review — Complete checkout with a simulated dummy-card payment

Traceability ID: **AISDLC-EPMCDMETST-73687**

## 1. Review scope
Review of `architecture.md` for implementing a multi-step checkout flow inside the cart drawer with deterministic dummy-card payment simulation.

## 2. Findings (risks / gaps) and decisions

### DR-1: Preserving checkout state when drawer closes (Option A)
**Risk:** The cart drawer component may unmount on close, losing checkout state.

**Decision:** Preserve checkout progress by ensuring checkout state is stored in a component that remains mounted even if the drawer UI is hidden. Implementation options:
- Keep the drawer mounted and toggle visibility via CSS/props.
- Lift checkout state to `Cart` (or higher) and only toggle rendering of inner content.

**Action:** Confirm by inspecting how the drawer open/close is implemented and choose the least invasive approach.

### DR-2: Sensitive data leakage
**Risk:** Card fields could be accidentally logged, stored, or included in errors.

**Decision:**
- No console logging.
- Keep payment details only in React state.
- Ensure decline messages never echo card number.

**Action:** Add unit tests around simulation and validation; do not snapshot-render payment values.

### DR-3: Validation and UX consistency
**Risk:** Inconsistent validation patterns across steps could harm usability.

**Decision:**
- Use a small, shared validators module.
- Gate “Next” by step validity.
- Display inline field errors plus optional step summary.

### DR-4: Double-submit / race conditions
**Risk:** Multiple rapid Confirm clicks could clear cart multiple times.

**Decision:** Use a `isSubmitting` boolean in `CheckoutFlow` to disable Confirm while processing.

### DR-5: Test strategy alignment
**Risk:** Adding Java UI tests would not match this repo’s CRA + Jest toolchain.

**Decision:** Keep to existing Jest + React Testing Library tests; they satisfy the story DoD.

## 3. Required updates to architecture
- None required at this time; architecture is acceptable pending verification of drawer mounting behavior.

## 4. Review checklist
- [x] Deterministic payment simulation mapping included
- [x] Sensitive data handling addressed
- [x] Multi-step flow defined
- [x] Clear rollback path
- [ ] Confirm drawer open/close lifecycle to ensure state preservation
