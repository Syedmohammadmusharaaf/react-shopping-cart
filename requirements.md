# Requirements — Complete checkout with a simulated dummy-card payment

Traceability ID: **AISDLC-EPMCDMETST-73687**

Status: Phase 1 approved by the user. The approved dummy-card allow-list clarification is recorded below.

## 1. Problem statement

The cart drawer currently shows a **Checkout** action that only triggers an alert. We need to implement a **multi-step checkout experience inside the cart drawer** that collects contact/shipping details, accepts **dummy card** details for demo purposes, and simulates payment outcomes locally (approved/declined). On success, the cart must be cleared and a confirmation displayed; on failure, the cart must remain unchanged and the user can retry.

## 2. Personas

- **Shopper (end user):** Wants to quickly complete a purchase in a familiar checkout flow and receive a confirmation.
- **Developer/Reviewer:** Needs a clear separation between UI, validation, and payment-simulation logic, with strong tests and no sensitive data leaks.

## 3. In-scope

- Multi-step checkout flow embedded in the **cart drawer** UI.
- Steps:
  1. **Contact & Shipping**
  2. **Payment (dummy card)**
  3. **Review & Confirm**
  4. **Result (success/failure)**
- Client-side validation with clear, accessible error messages.
- Local payment simulation with deterministic outcomes based on dummy card numbers.
- Confirmation view including mock order reference and total.
- Clearing cart after successful simulated payment.
- Focused unit/integration tests.
- Update `README.md` describing the local checkout simulation.

## 4. Out of scope

- Real payment gateway integration.
- Server-side order placement, inventory, or shipping.
- Persisting orders to a database.

## 5. Functional requirements

### FR-1 — Entry point

- The existing **Checkout** alert in `src/components/Cart/Cart.tsx` must be replaced.
- If cart is empty, checkout cannot start and a clear message must be shown (or the CTA disabled).

### FR-2 — Multi-step checkout flow

- Checkout is a multi-step experience inside the cart drawer.
- Navigation:
  - User can proceed to the next step only when current step is valid.
  - User can go back to previous steps without losing entered information.

### FR-3 — Contact & shipping details collection

Capture at minimum:

- Email
- First name, last name
- Address line 1
- City
- Postal/ZIP code
- Country (can be simple text/select depending on existing UI patterns)

Validation:

- Email format must be valid.
- Required fields must not be empty.

### FR-4 — Payment details (dummy)

Capture at minimum:

- Card number
- Expiry (MM/YY or MM/YYYY)
- CVV

Rules:

- The UI must clearly indicate that this is **dummy/demo payment only**.
- Accept only the four documented dummy card numbers in FR-6. Reject all other card numbers before payment simulation.
- Expiry and CVV are format-validated demo values; they are never verified by or sent to a payment provider.
- Payment result is simulated based on card number (see FR-6).

### FR-5 — Order review

- Show order summary (items + total) and entered shipping/contact information.
- Provide **Confirm payment** action.

### FR-6 — Payment simulation outcomes

The payment simulation must be deterministic based on card number:

| Dummy Card Number | Expected Result | Scenario           |
| ----------------- | --------------- | ------------------ |
| 4242424242424242  | Approved        | Successful payment |
| 4000000000000002  | Declined        | Card declined      |
| 4000000000009995  | Declined        | Insufficient funds |
| 4000000000000069  | Declined        | Expired card       |

- For declined payments, show a user-friendly failure message matching the scenario.
- For approved payments:
  - Generate mock order reference (timestamp + random is acceptable).
  - Clear cart.
  - Show confirmation including order reference and total.

### FR-7 — Retry behavior

- When payment is declined:
  - Cart must remain unchanged.
  - User must be able to go back to Payment step and retry (or retry directly).

### FR-8 — Data safety and privacy

- Card number / expiry / CVV must:
  - never be sent to a server
  - never be persisted (no localStorage/sessionStorage)
  - never be logged to console
- Only store payment data in-memory for the duration of the checkout flow.

## 6. Non-functional requirements

### NFR-1 — Accessibility

- All inputs must have associated labels.
- Errors must be announced/visible (e.g., `aria-live` region for step-level errors).
- Keyboard navigation must work across steps and actions.

### NFR-2 — Responsive UI

- Checkout must render and be usable on both desktop and mobile viewports.

### NFR-3 — Maintainability

- Payment simulation logic should be isolated (pure function/service) for testability.
- Components should remain reasonably small; prefer reusable form sections.

### NFR-4 — Security hygiene

- Avoid leaking sensitive fields through logs, analytics, or thrown errors.
- Use secure defaults for state handling (in-memory only).

## 7. Acceptance criteria (Gherkin)

### AC-1 — Checkout entry

```gherkin
Given the cart has at least one item
When I open the cart drawer and click "Checkout"
Then I should see step 1 of the checkout flow
And I should see the cart products, quantities, and total
```

### AC-2 — Empty cart prevention

```gherkin
Given the cart is empty
When I attempt to start checkout
Then I should not be able to proceed to checkout
And I should see a message indicating the cart is empty
```

### AC-3 — Successful simulated payment

```gherkin
Given the cart has items
And I have entered valid contact and shipping details
And I enter card number "4242424242424242" with valid expiry and CVV
When I confirm the payment
Then the payment should be approved
And I should see a confirmation containing an order reference and the total
And the cart should be cleared
```

### AC-4 — Declined card: card declined

```gherkin
Given the cart has items
And I have entered valid contact and shipping details
And I enter card number "4000000000000002"
When I confirm the payment
Then the payment should be declined with message "Card declined" (or equivalent)
And the cart should remain unchanged
And I should be able to retry payment
```

### AC-5 — Declined card: insufficient funds

```gherkin
Given the cart has items
And I enter card number "4000000000009995"
When I confirm the payment
Then the payment should be declined with message indicating insufficient funds
And the cart should remain unchanged
```

### AC-6 — Declined card: expired

```gherkin
Given the cart has items
And I enter card number "4000000000000069"
When I confirm the payment
Then the payment should be declined with message indicating an expired card
And the cart should remain unchanged
```

### AC-7 — Data safety

```gherkin
Given I am in checkout and entering dummy card details
When the application processes the simulated payment
Then no card data should be sent over the network
And no card data should be written to local storage
And no card data should be logged to the console
```

### AC-8 — Reject unsupported card numbers

```gherkin
Given I am in the dummy payment step
When I enter a 16-digit card number not listed in FR-6
Then the payment step should identify it as an unsupported demo card
And I should not be able to proceed to review
And no payment simulation should run
```

## 8. Edge cases

- User navigates back and edits shipping info after reaching review step.
- User closes the cart drawer mid-checkout and reopens it; entered details and step progress are preserved in memory, and the order summary reflects the current cart.
- Multiple rapid clicks on confirm button (must prevent double-submit).
- Invalid expiry formats / expired dates.
- Non-numeric card/CVV input handling.

## 9. Success metrics

- 100% pass rate for newly added checkout tests in CI.
- No console logs containing card details (verified by code review + tests where feasible).
- Checkout flow completion for dummy card approval path works reliably.

## 10. Approval checklist (Gate 1)

- [x] Functional requirements match the user story and the provided dummy-card mapping.
- [x] Out-of-scope items are explicitly excluded.
- [x] Acceptance criteria cover success + decline scenarios + empty cart.
- [x] Data safety constraints are explicit.
- [x] Test expectations are captured.

Phase 1 approval was received from the user on 2026-12-02. During Phase 4 planning, the user explicitly approved restricting card-number input to the four documented dummy cards; this clarification adds no real-payment functionality.

## 11. Implementation-plan traceability aliases

The implementation plan uses stable `REQ-XXX` aliases for these existing requirements. The aliases do not change the approved requirement intent.

| Requirement ID | Source                                                                |
| -------------- | --------------------------------------------------------------------- |
| REQ-001        | FR-1, AC-1, AC-2: checkout entry and empty-cart prevention            |
| REQ-002        | FR-2: step navigation and preservation of entered values              |
| REQ-003        | FR-3: contact and shipping details                                    |
| REQ-004        | FR-4 and AC-8: dummy-card-only input policy                           |
| REQ-005        | FR-5 and AC-1: order summary and review                               |
| REQ-006        | FR-6, AC-3, AC-4, AC-5, AC-6: deterministic payment outcomes          |
| REQ-007        | FR-7: retry and cart state behavior                                   |
| REQ-008        | FR-8, NFR-4, AC-7: payment-data privacy                               |
| REQ-009        | NFR-1: accessibility                                                  |
| REQ-010        | NFR-2: responsive UI                                                  |
| REQ-011        | NFR-3: maintainable, testable design                                  |
| REQ-012        | Jira Definition of Done and section 9: tests, lint, build, and README |
