# Architecture - Complete checkout with a simulated dummy-card payment

Traceability ID: **AISDLC-EPMCDMETST-73687**

Status: Phases 1–4 approved; Phase 5 implementation may begin.

## 1. Scope and current state

The change replaces the alert-based Checkout action in `src/components/Cart/Cart.tsx` with an accessible, client-only checkout flow. The source of truth is `EPMCDMETST-73687.doc`; detailed functional and non-functional requirements are in `requirements.md`.

The application is a React single-page app. `App` is wrapped in `ProductsProvider` and `CartProvider`. Product catalog data is loaded from local JSON in development and Firebase Realtime Database in production. Cart products, totals, and drawer visibility are held in React context. There is no order API, payment provider, or order database.

The repository already has a `CheckoutFlow`, validators, and a pure payment simulator, but `Cart.tsx` still invokes the old alert. The checkout flow is not integrated into the cart. This is a known implementation gap, not an architecture assumption.

## 2. Architectural goals

- Keep checkout client-only; do not send card data to the product catalog service or any server.
- Keep cart state as the source of truth for products and totals.
- Separate checkout orchestration, step presentation, validation, and payment simulation.
- Preserve the in-progress form when the cart drawer is closed and reopened, while keeping payment data in memory only.
- Make the design testable with the existing Jest and React Testing Library setup.
- Enforce an explicit human approval gate between each capstone phase.

## 3. Application component design

### 3.1 Presentation

`App` remains the application shell. `Cart` owns the checkout-started state and composes the cart view with `CheckoutFlow`. The `Cart` component remains mounted under `App`, while the current `{isOpen && ...}` branch unmounts its drawer contents. To preserve checkout progress when the drawer closes, the checkout flow must remain mounted under `Cart` once started; the drawer's existing off-screen positioning can hide it without destroying its React state.

`CheckoutFlow` owns step navigation and temporary form state. It should orchestrate focused presentation components for:

1. Contact and shipping
2. Dummy payment
3. Review and confirmation
4. Success or decline result

The existing flow currently renders all step markup inline. Extracting those sections into focused components is the target design; it is not yet implemented.

Use the project's existing Styled Components patterns for presentation and responsive layout rather than adding a UI framework.

### 3.2 State and domain logic

- `CartProvider` remains authoritative for cart products and totals.
- Extend the cart hook with a `clearCart` action that clears products and recalculates the total through the existing cart-total path. Do not have checkout mutate context state directly.
- Show the live cart summary while checkout is in progress. Capture an immutable order snapshot at confirmation so the approved result remains accurate after the cart is cleared.
- `CheckoutFlow` keeps contact/shipping values, dummy card number, expiry, and CVV in component memory only.
- `checkoutValidators` remains a pure validation module for required fields, email, card number, expiry, and CVV.
- `paymentSimulation` remains a pure function. It maps the documented dummy cards to deterministic approval or scenario-specific decline results and has no network, storage, or logging side effects.

### 3.3 Data and state transitions

`CheckoutStep` is `contact | payment | review | result`.

`ContactShippingDetails` contains email, first name, last name, address line, city, postal code, and country. `PaymentDetails` contains card number, expiry, and CVV. `CheckoutResult` contains an approved order reference or a decline reason/message; it must never contain card data.

The flow is:

1. Checkout can start only when the cart has products. Show its current products, quantities, and total on the first step.
2. Valid contact/shipping data advances to payment; valid payment data advances to review.
3. Review uses the current cart products and total and the collected contact/shipping details. If the cart changes while the drawer is closed, the summary reflects the current cart when the user reopens it.
4. On confirmation, capture the current products and total before running the local simulator. Approval clears the cart and shows a mock order reference and the captured total. Decline leaves cart state unchanged and permits retry from payment.
5. Closing and reopening the drawer preserves the in-progress checkout. A new checkout starts with fresh form state. Card fields are cleared when the checkout is explicitly abandoned or completed; they are never persisted.

### 3.4 Cart clearing contract

The existing `useCart` exposes product add/remove/quantity operations but no clear operation. Add a dedicated clear operation in the cart hook layer, implemented by setting the product list to empty and updating the total to the existing empty-cart values. Pass this operation to checkout as an approval callback. Declines and validation failures must not call it.

## 4. Error handling, accessibility, and privacy

- Keep invalid-field messages beside their controls, associate them with inputs, and announce step-level errors with an appropriate live region.
- Use semantic headings, labeled inputs, keyboard-operable controls, visible focus, and disabled/guarded progression for invalid steps.
- Accept only one of the four documented dummy card numbers with optional spaces and a 3- or 4-digit CVV. Reject unsupported numbers, alphabetic input, and punctuation rather than silently stripping it.
- Prevent duplicate confirmation while processing.
- Treat validation failures and declined demo payments as expected user-visible outcomes; do not throw errors containing input values.
- Do not log card fields, store them in local/session storage, include them in analytics, or send them in requests. The existing product catalog request remains unrelated and receives no checkout data.
- On success, clear sensitive form state after the result has been produced. On retryable declines, retain only the in-memory state needed for the retry.

## 5. AI-assisted SDLC workflow design

The delivery workflow follows the eight phases in the capstone document. Each phase produces a reviewable artifact and stops at a human gate. Approval must name the phase or artifact being approved; silence or an earlier approval is not permission to advance. Phase 8 PR creation is a separate side effect and requires explicit approval.

| Phase                  | Copilot capability                                             | Phase output                               | Human gate                                           |
| ---------------------- | -------------------------------------------------------------- | ------------------------------------------ | ---------------------------------------------------- |
| 1. Requirements        | Analyst role and requirements prompt                           | `requirements.md`                          | Approve scope and acceptance criteria                |
| 2. Architecture        | Architect role and architecture prompt                         | `architecture.md` and architecture diagram | Approve components, state ownership, and risks       |
| 3. Design review       | Reviewer prompt and privacy/accessibility skills               | `design-review.md`                         | Accept findings and decisions                        |
| 4. Implementation plan | Planning prompt and task traceability                          | `impl-plan.md` with requirement mapping    | Approve ordered tasks and validation                 |
| 5. Implementation      | Developer role, implementation skill, focused code tools       | Application and test changes               | Approve implementation batch before review           |
| 6. Review              | Code-review prompt and security/privacy checklist              | Findings and disposition                   | Accept findings or approve documented residual risks |
| 7. Verification        | QA role, test skills, and local test/build/lint tools          | Recorded test, lint, and build evidence    | Approve results or authorize remediation             |
| 8. PR preparation      | Release/Docs role and PR-prep skill; GitHub MCP for PR actions | PR description and created PR              | Explicitly authorize PR creation                     |

Repository instructions are the cross-cutting policy layer. The current `copilot/agents`, `copilot/prompts`, and `copilot/skills` files are reusable Markdown references; the architecture phase recommends making the needed assets discoverable as native Copilot customizations in a later enablement/implementation phase. Do not claim a Markdown role description is an active Copilot agent unless it is installed in a supported custom-agent location.

The workspace `.vscode/mcp.json` configures the GitHub MCP endpoint. Use it only for repository/PR operations in the release phase, after human authorization. It is not part of payment processing and must never receive payment data. The application does not need an MCP server at runtime.

## 6. Testing and verification architecture

- Unit tests cover validators and each deterministic payment mapping.
- React Testing Library tests cover empty-cart prevention, valid step navigation, back navigation, approval and cart clearing, each decline and cart preservation, retry, live cart summary changes, correct confirmation total after cart clearing, and drawer close/reopen state preservation.
- Privacy tests or review checks verify payment data is not persisted, logged, or sent.
- Use the existing commands: `npm test -- --watchAll=false`, `npm run lint`, and `npm run build`.
- A passing production build is not sufficient if a checkout behavior test fails. Report baseline lint issues separately from issues introduced by the feature.

## 7. Deployment, rollout, and rollback

No backend, database, schema, payment gateway, or deployment configuration changes are required. The feature ships as part of the existing React application. Roll back by reverting checkout integration and related UI/domain changes; cart context remains the source of truth.

## 8. Phase 2 approval record

- [x] The proposed component and state ownership was accepted.
- [x] The proposed drawer close/reopen behavior was accepted.
- [x] The client-only, in-memory payment-data boundary was accepted.
- [x] The proposed cart hook clear action and checkout-start order snapshot was accepted.
- [x] The Copilot phase gates and intended GitHub MCP use were accepted.
- [x] Human approval received to proceed to Phase 3.

The Phase 3 review identified a stale-cart risk in the checkout-start snapshot decision. The revised confirmation-time snapshot was approved by the user on 2026-12-02 and does not retroactively change the Phase 2 approval record.

## 9. Phase 3 approval record

- [x] Design-review findings and decisions were approved by the user on 2026-12-02.
- [x] Revised architecture decisions are ready to be used by the implementation plan.

## 10. Phase 4 approval record

- [x] The implementation plan was approved by the user on 2026-12-02.
- [x] Jest/React Testing Library plus Playwright browser E2E was approved for verification.
