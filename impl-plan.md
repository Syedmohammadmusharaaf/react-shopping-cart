# Implementation Plan — Complete checkout with a simulated dummy-card payment

Traceability ID: **AISDLC-EPMCDMETST-73687**

## 1. Plan overview
Implement a multi-step checkout flow inside the cart drawer, replacing the existing Checkout alert. Use deterministic dummy-card simulation for payment outcomes, ensure sensitive payment data stays in-memory only, and add focused tests.

## 2. Branch strategy (proposed)
- Branch name: `feature/checkout`
- Commit strategy (small, reviewable commits):
  1. `docs(requirements): add requirements.md`
  2. `docs(design): add architecture and design review`
  3. `feat(checkout): add payment simulation + validators`
  4. `feat(checkout): add checkout flow components`
  5. `feat(cart): integrate checkout flow into cart drawer`
  6. `test(checkout): add unit + integration tests`
  7. `docs(readme): document local checkout simulation`

> Note: commits 1–2 already exist as local file additions in this workspace; we’ll align actual commits when we switch to implementation.

## 3. Task breakdown (dependency-ordered)

### T1 — Repository & conventions reconnaissance
- Inspect existing cart drawer behavior:
  - Determine whether drawer content unmounts on close.
  - Identify how cart state is stored/cleared.
- Confirm styling approach and component structure (Styled Components is present).

**Outputs:** notes embedded in PR description (or a small internal comment) on where state is stored.

### T2 — Define types and pure logic (low-risk foundation)
- Add a pure payment simulation module:
  - Map card numbers to outcomes and messages.
- Add validators module:
  - email, required fields, card number, expiry, CVV.
- Add unit tests for both modules.

**Acceptance:** deterministic mapping tested; validators tested.

### T3 — Build checkout flow UI components
- Create `CheckoutFlow` orchestrator:
  - step state, navigation, per-step validation, submit handling, `isSubmitting`.
- Implement step components:
  - Contact & Shipping step
  - Payment step (dummy label)
  - Review step
  - Result view (success/failure + retry)
- Ensure accessibility:
  - proper labels, `aria-live` for errors, keyboard navigation.

**Acceptance:** user can complete steps and see review screen using dummy data.

### T4 — Integrate into `Cart.tsx`
- Replace Checkout alert with rendering of `CheckoutFlow`.
- Ensure empty cart prevention.
- Ensure state preservation when drawer closes/reopens (Option A):
  - Lift checkout state as needed based on drawer lifecycle.

**Acceptance:** checkout is available only with items; progress preserved when closing/reopening drawer.

### T5 — Behavior: clear cart on approval, preserve on decline
- Use existing cart clear/remove API to clear cart only on approved outcome.
- Declines:
  - show scenario-specific message
  - allow retry

**Acceptance:** aligns with requirements + Gherkin AC.

### T6 — Integration tests (React Testing Library)
Add/extend tests to cover:
- Empty-cart prevention
- Successful payment clears cart
- Declined payment preserves cart
- Step validation gating

**Note:** Use existing Jest/RTL setup; avoid snapshots that contain payment data.

### T7 — Documentation
- Update `README.md`:
  - Explain local dummy payment simulation and test card numbers.

### T8 — Quality checks
- Run (locally/CI):
  - `npm run lint`
  - `npm test`
  - `npm run build`
- Fix any formatting issues via Prettier.
-Code quality checking .

## 4. Files/modules likely to change
- `src/components/Cart/Cart.tsx` (replace alert, integrate flow)
- `src/components/Cart/style.ts` (if needed for checkout layout)
- New modules under (proposed):
  - `src/components/Checkout/*` (new components)
  - `src/services/paymentSimulation.ts` or `src/domain/paymentSimulation.ts`
  - `src/utils/validators.ts`
- Tests:
  - new `*.test.ts(x)` files for modules and checkout flow
- `README.md`

## 5. Rollback plan
- Revert the PR to restore previous Cart checkout behavior (alert).
- Keep changes isolated to new checkout components/modules; minimal impact radius.

## 6. Open decisions / questions
- Where best to keep checkout state so it survives drawer close/reopen (depends on drawer lifecycle). We will decide after T1.
