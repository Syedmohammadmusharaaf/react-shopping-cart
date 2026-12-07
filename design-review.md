# Design Review - Complete checkout with a simulated dummy-card payment

Traceability ID: **AISDLC-EPMCDMETST-73687**

Review status: Approved by the user on 2026-12-02 to proceed to Phase 4.

## 1. Review scope

Reviewed `architecture.md` and the current `Cart`, `CheckoutFlow`, cart hooks/context, validators, payment simulator, Copilot workflow assets, and the Jira source story. This review is a design/implementation-readiness gate; it does not change application code.

## 2. Findings and decisions

### DR-1 - Drawer lifecycle and checkout state

**Priority:** High
**Finding:** `Cart` remains mounted, but its `{isOpen && ...}` branch removes its children. Mounting `CheckoutFlow` only inside that branch loses progress on close.
**Decision:** Keep the flow mounted under `Cart` after checkout starts. The existing off-screen drawer layout hides it without unmounting it. Keep card data in component memory only.

### DR-2 - Cart changes while checkout is hidden

**Priority:** High
**Finding:** The product catalog remains available when the drawer closes, so the shopper can change the cart while a checkout is paused. A checkout-start snapshot could become stale, and clearing the entire cart after approval could discard products added later.
**Decision:** The checkout summary uses current cart props and reflects changes when reopened. Capture a final order snapshot immediately before simulation; use it for the confirmation result, then clear the cart only on approval. Block checkout/confirmation if the cart is empty.

### DR-3 - Cart integration and clear behavior

**Priority:** High
**Finding:** `Cart.tsx` still uses `alert`; it does not render `CheckoutFlow`. `useCart` has no dedicated clear action, and checkout must not write context internals directly.
**Decision:** Replace the alert path with checkout entry, guard entry with actual cart products, and add a `clearCart` operation in the cart hook layer that updates both products and totals. Wire it only to approved outcomes.

### DR-4 - Payment input normalization

**Priority:** High
**Finding:** `isValidCardNumber` and `isValidCvv` currently remove all non-digits before checking length, so alphabetic characters can be accepted. The simulator removes spaces only, so validation and simulation can disagree for punctuation-separated values.
**Decision:** Accept only the four documented dummy card numbers with optional spaces for formatting, and digits only for CVV. Use one canonicalization rule for validation and simulation; reject unsupported numbers and other characters with an actionable message.

### DR-5 - Order summary and result consistency

**Priority:** High
**Finding:** The current flow shows only the total before contact entry and the item list only at review. The Jira story expects products, quantities, and total in the checkout summary. Also, the success result must not read its total from cart state after the cart has been cleared.
**Decision:** Show items, quantities, and total from the live cart on the first step and review. Capture the total and items at confirmation and render the approved result from that snapshot.

### DR-6 - Validation feedback and accessibility

**Priority:** Medium
**Finding:** Labels currently wrap inputs, but field errors are not programmatically associated with their inputs. All validation errors display before interaction, and step changes do not explicitly manage focus.
**Decision:** Add input IDs, `aria-invalid`, and `aria-describedby`; reveal errors on blur or attempted progression; focus the new step heading after navigation; keep error announcements concise and keyboard accessible.

### DR-7 - Single-submit behavior

**Priority:** Medium
**Finding:** Payment simulation is synchronous but wrapped in an async submission function. The design should not rely only on a render-delayed state update to prevent rapid duplicate confirmation.
**Decision:** Keep confirmation guarded with an immediate submission latch and a disabled button. Avoid adding a fake network delay or payment API.

### DR-8 - Copilot assets and human gates

**Priority:** Medium
**Finding:** The repository contains useful prompts, agent-role descriptions, and skills as Markdown under `copilot/`, but those files are references rather than automatically active Copilot customizations. The workspace GitHub MCP config is separate from the nested project repository.
**Decision:** In the implementation/enablement plan, map reusable content to supported Copilot instruction, prompt, agent, and skill locations; document workspace MCP setup without committing credentials. Use GitHub MCP only for Phase 8 repository/PR work, after explicit approval. It is never used for payment handling.

## 3. Architecture updates required before implementation

The Phase 2 architecture has been revised to:

- Use the live cart summary during an open or paused checkout, then snapshot the order at confirmation.
- Preserve the confirmed total/items after successful cart clearing.
- Reject invalid non-digit card/CVV characters rather than silently stripping them.
- Include entry-step summary, accessibility associations/focus, and rapid-submit protection in the implementation and test plan.
- Treat native Copilot customization discovery and approval gates as explicit enablement work.

## 4. Review checklist

- [x] Drawer close/reopen lifecycle is understood and addressed.
- [x] Mutable cart behavior and final order snapshot are addressed.
- [x] Client-only payment-data boundaries are explicit.
- [x] Validation/simulation normalization mismatch is identified with a decision.
- [x] Empty-cart and cart-clearing integration is defined.
- [x] Accessibility and test implications are recorded.
- [x] Copilot customization and GitHub MCP boundaries are documented.
- [x] Human approval received to proceed to Phase 4.

## Phase 6 code review and remediation

Review status: complete. The user approved Phase 5 and authorized this Phase 6 review before it began.

### CR-1 — Non-space whitespace accepted around card numbers

**Priority:** Medium
**Finding:** `normalizeCardNumber` trimmed input before validating it, so leading tabs or trailing newlines were removed and an otherwise supported card number passed validation. This conflicted with the approved rule to accept literal spaces only as formatting and reject other characters.
**Disposition:** Accepted and fixed in `src/utils/checkoutValidators.ts` by validating the original input against digits and literal spaces before removing spaces. Added leading-tab and trailing-newline rejection assertions to `src/utils/checkoutValidators.test.ts`.

### CR-2 — Network privacy test covered fetch but not XMLHttpRequest

**Priority:** Low
**Finding:** The privacy test asserted no `window.fetch` call, but would not detect a request initiated through `XMLHttpRequest` (including common XHR-backed clients).
**Disposition:** Accepted and fixed in `src/components/Checkout/CheckoutFlow.test.tsx` with spies on `XMLHttpRequest.open` and `XMLHttpRequest.send`, alongside the existing fetch assertion. Code review found no checkout network calls.

### Phase 6 validation evidence

- Targeted regression tests: 2 suites, 12 tests passed.
- Full Jest/RTL: 22 suites, 51 tests, 12 snapshots passed.
- Production build, changed-file ESLint, and changed-file Prettier checks passed.
- Repository-wide lint remains at the documented pre-existing baseline of 7 unrelated errors and 2 warnings.
- Phase 6 user gate: awaiting explicit approval to proceed to Phase 7.
