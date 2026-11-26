# Architecture — Complete checkout with a simulated dummy-card payment

Traceability ID: **AISDLC-EPMCDMETST-73687**

## 1. Overview
We will implement a **multi-step checkout flow** inside the existing **cart drawer** UI. The flow replaces the current alert-based checkout action in `src/components/Cart/Cart.tsx`.

The solution is **client-only** (no backend/payment gateway). Card data is used **only in-memory** and never persisted or sent over the network.

## 2. Key design goals
- **Minimal & reversible changes**: isolate new logic into small components and a pure “payment simulation” module.
- **Testability**: pure functions for payment simulation + React Testing Library integration tests for the flow.
- **Privacy**: no persistence/logging of payment details.
- **Accessibility**: labels, keyboard navigation, focus management, `aria-live` messaging.

## 3. Components and responsibilities

### 3.1 UI components

#### `Cart` (existing)
- Hosts the cart drawer UI.
- Replaces alert-based checkout action with a toggle that renders the checkout flow.
- Shows either:
  - cart items + totals + checkout CTA (pre-checkout)
  - checkout flow (in-checkout)
  - confirmation/failure result (post-submit)

#### `CheckoutFlow` (new)
A stateful component that orchestrates:
- Step navigation (Back/Next)
- Validation gating per step
- Submit handling (disable double-submit)
- Payment simulation integration
- Rendering of step components

Checkout steps:
1. **Contact & Shipping**
2. **Payment (dummy card)**
3. **Review & Confirm**
4. **Result** (success/failure)

#### Step components (new)
- `CheckoutContactShippingStep`
- `CheckoutPaymentStep`
- `CheckoutReviewStep`
- `CheckoutResult`

These are presentational + local validation display; the parent owns overall state.

### 3.2 Domain/logic modules

#### `paymentSimulation` (new; pure module)
- Exposes `simulatePayment(cardNumber: string): PaymentSimulationResult`
- Implements deterministic mapping:
  - `4242424242424242` → Approved
  - `4000000000000002` → Declined (card declined)
  - `4000000000009995` → Declined (insufficient funds)
  - `4000000000000069` → Declined (expired card)
- No side effects, no logging.

#### `validators` (new; pure module)
- Email validation
- Required-field checks
- Card number format validation (numeric + length)
- Expiry parsing/validation
- CVV validation

## 4. Data model

### 4.1 Checkout state (in-memory)
Owned by `CheckoutFlow` and preserved if cart drawer closes/reopens (Option A) by **lifting state to a parent that remains mounted** while drawer toggles.

Suggested types:
- `CheckoutStep = 'contact' | 'payment' | 'review' | 'result'`
- `ContactShippingDetails`:
  - email, firstName, lastName, address1, city, postalCode, country
- `PaymentDetails`:
  - cardNumber, expiry, cvv
- `CheckoutOutcome`:
  - status: 'idle' | 'approved' | 'declined'
  - declineReason?: 'card_declined' | 'insufficient_funds' | 'expired_card'
  - orderRef?: string

### 4.2 Cart state
- Existing cart state/store/context is the source of truth.
- On approval: call existing **clear cart** action.
- On decline: do nothing to cart state.

## 5. User flow (sequence)

1. User opens cart drawer.
2. User clicks Checkout.
3. CheckoutFlow shows Step 1 (Contact & Shipping).
4. User completes Step 1, clicks Next.
5. User completes Payment step, clicks Next.
6. Review step shows order summary and entered details.
7. User clicks Confirm.
8. `simulatePayment` runs locally:
   - If approved: generate order reference, clear cart, show confirmation.
   - If declined: show error, allow retry/back.

## 6. Error handling
- Step-level validation errors displayed inline + summary area.
- Payment decline is treated as a controlled outcome (not a thrown exception).
- Prevent double-submit by disabling confirm button while processing.

## 7. Observability (minimal)
- No logging of sensitive payment fields.
- If we add any debug logging, it must exclude card data and be removed before PR.

## 8. Security & privacy
- Payment details stay in React state only.
- Do not use localStorage/sessionStorage.
- Do not send payment fields over network.
- Avoid console logging.

## 9. Testing strategy (high-level)
- Unit tests for pure modules:
  - `paymentSimulation` mapping
  - validators
- Integration tests for checkout flow:
  - successful payment clears cart
  - declined payment preserves cart
  - empty-cart prevention

## 10. Migration / rollout
- No data migrations.
- Feature is confined to cart drawer UI; easy rollback by reverting `Cart.tsx` changes.

## 11. Rollback plan
- Revert PR or toggle off the checkout rendering (if we introduce a local feature flag).
