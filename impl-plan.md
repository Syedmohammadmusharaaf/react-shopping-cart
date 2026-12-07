# Implementation Plan: Complete checkout with simulated dummy-card payment

**Date**: 2026-12-02 | **Spec**: [requirements.md](./requirements.md)
**Traceability ID**: `AISDLC-EPMCDMETST-73687`
**Status**: Phases 5 through 7 are approved with the documented Playwright waiver. Phase 8 created PR #1. Phase 9 validation is blocked pending GitHub checks/reviews and explicit merge approval. Phase 10 cleanup is not started and requires a reviewed candidate list and exact-path approval.

## Summary

Integrate the existing checkout flow into the cart drawer, implement the user-approved strict allow-list for the four documented demo card numbers, preserve checkout state while the drawer is closed, snapshot the order at confirmation, and clear the cart only after a simulated approval. Keep all payment data transient and local. Add focused Jest/React Testing Library coverage, browser E2E coverage, user documentation, and active Copilot SDLC assets with explicit human approval gates. Do not create a PR without separate, explicit user authorization in Phase 8.

## Technical Context

**Language/Version**: TypeScript and React; project currently pins Node 14.17.3 while the available local runtime is Node 20.19.
**Primary Dependencies**: Existing React app, styled-components, Jest, React Testing Library, and Husky v4/lint-staged. Add Playwright only after this plan is approved.
**Storage**: Cart and checkout state are held in React context/component memory. There is no checkout API, payment processor, or database.
**Testing**: Jest/React Testing Library for unit and component/integration tests; Playwright Chromium for browser journeys.
**Target Platform**: Browser-based single-page application.
**Performance Goals**: No numeric performance target is specified; checkout interactions should remain immediate and avoid duplicate submissions.
**Constraints**: Demo-only payment; do not send, persist, or log card data. Preserve pre-existing worktree changes, including `package-lock.json`. Do not add a real payment integration, backend, or database.

### Baseline evidence

- `npm test -- --watchAll=false`: exit code `1`; 21/22 suites and 41/42 tests passed (12 snapshots passed). The existing cart checkout test fails because `Cart.tsx` still uses the alert-based path.
- `npm run lint`: exit code `1`; 7 errors and 2 warnings in existing unrelated test/declaration files.
- Production build: passed in the previous baseline run.
- Node.js `20.19` is available. The project `.nvmrc` and CircleCI image currently target Node `14.17.3`.
- Docker daemon is unavailable. This SPA has no external infrastructure to containerize, so Docker is not a test prerequisite.
- Playwright is not currently installed. Its browser installation and the required Node/CI alignment are planned below.

## Constitution Check

No separate `constitution.md` is present. Use the principles in `.github/copilot-instructions.md` and the approved requirements/design artifacts as the project constitution.

| Principle                                      | Result | Evidence                                                                                     |
| ---------------------------------------------- | ------ | -------------------------------------------------------------------------------------------- |
| Preserve existing behavior outside checkout    | PASS   | Scope is limited to cart/checkout flow, directly related tests, docs, and enablement assets. |
| Minimize sensitive data exposure               | PASS   | Demo-only data remains transient; tests must assert no network/storage/log leakage.          |
| Keep changes testable and reversible           | PASS   | Pure validation/simulation logic, focused test coverage, and scoped changes.                 |
| Require a human decision at each SDLC boundary | PASS   | Approval ledger and phase prompts capture explicit gate decisions.                           |
| Avoid unsupported tooling assumptions          | PASS   | Playwright and Node/CI changes are explicit plan items, not assumed complete.                |

## Applied Guidelines

- No matching technology-migration guideline applies: this is a feature change in the existing React application, not a framework migration. The `jsts-framework-migration` and `struts-to-spring` guides are not applicable.
- Follow the existing TypeScript, React, styled-components, Jest/RTL, and Husky conventions found in the repository.

## Implementation Steps

### Phase 5 — Implementation

#### Step 1 (Plan item 1.1): Strict demo-card validation and deterministic simulation

- **Requirements**: REQ-004, REQ-006, REQ-008
- **Design inputs**: [requirements.md](./requirements.md), [architecture.md](./architecture.md), [design-review.md](./design-review.md)
- **Description**: Extend the existing pure validator in `src/utils/checkoutValidators.ts`. Accept only the four documented dummy card numbers; permit optional spaces as formatting, reject other characters rather than stripping them, and keep expiry/CVV format-only. Keep simulation deterministic and ensure card data is not persisted or logged.
- **Tasks**:
  - [x] T001 [US1] [Plan:1.1] Add focused allow-list, formatting, invalid-input, and outcome tests in `src/domain/paymentSimulation.test.ts` and `src/utils/checkoutValidators.test.ts`.
  - [x] T002 [US1] [Plan:1.1] Implement strict card-number canonicalization/allow-list validation in `src/utils/checkoutValidators.ts` and preserve deterministic outcomes in `src/domain/paymentSimulation.ts`.

#### Step 2 (Plan item 1.2): Cart clearing API

- **Requirements**: REQ-001, REQ-007
- **Design inputs**: [architecture.md](./architecture.md), [design-review.md](./design-review.md)
- **Description**: Add a single cart operation that clears products and recalculates/resets the total through the existing context/hook pattern.
- **Tasks**:
  - [x] T003 [US1] [Plan:1.2] Add a `clearCart` behavior test in `src/contexts/cart-context/__tests__/useCartProducts.test.tsx`, including the resulting products and total.
  - [x] T004 [US1] [Plan:1.2] Implement and expose `clearCart` through `src/contexts/cart-context/useCartProducts.ts` and `src/contexts/cart-context/useCart.ts`.

#### Step 3 (Plan item 1.3): Cart-drawer checkout lifecycle

- **Requirements**: REQ-001, REQ-002, REQ-005, REQ-007
- **Design inputs**: [requirements.md](./requirements.md), [architecture.md](./architecture.md), [design-review.md](./design-review.md)
- **Description**: Replace the alert path in `src/components/Cart/Cart.tsx` with the existing checkout flow. Prevent entry for an empty cart, keep the flow mounted while the drawer is closed, show the live cart summary while checkout is paused, snapshot the confirmed order, and clear the cart only after an approved result. Keep the final result tied to that immutable order snapshot.
- **Tasks**:
  - [x] T005 [US1] [Plan:1.3,1.5] Extend `src/components/Cart/Cart.checkout.test.tsx` for checkout entry, empty-cart prevention, close/reopen state preservation, live summary updates, and success/decline cart behavior.
  - [x] T006 [US1] [Plan:1.3] Integrate `CheckoutFlow` in `src/components/Cart/Cart.tsx`; wire `clearCart`, entry guards, and drawer lifecycle without changing unrelated cart behavior.

#### Step 4 (Plan item 1.4): Validation, review summary, and accessible checkout UX

- **Requirements**: REQ-002, REQ-003, REQ-004, REQ-005, REQ-009, REQ-010, REQ-011
- **Design inputs**: [requirements.md](./requirements.md), [architecture.md](./architecture.md), [design-review.md](./design-review.md)
- **Description**: Ensure each step blocks invalid progression, associates errors with fields, supports keyboard/screen-reader use, shows a consistent review summary, guards against duplicate submissions, and fits narrow viewports. Reuse existing checkout markup/styling patterns; do not add a component layer without need.
- **Tasks**:
  - [x] T007 [US1] [Plan:1.4,1.5] Extend `src/components/Checkout/CheckoutFlow.test.tsx` for step validation, order-summary consistency, approved/declined outcomes, retry, and duplicate submission prevention.
  - [x] T008 [US1] [Plan:1.4] Update `src/components/Checkout/CheckoutFlow.tsx` and add `src/components/Checkout/style.ts` for the approved validation rules, review-time order snapshot, accessible errors, responsive layout, and guarded submission.

#### Step 5 (Plan item 1.5): Cross-step integration and privacy test coverage

- **Requirements**: REQ-001, REQ-002, REQ-004, REQ-005, REQ-006, REQ-007, REQ-008, REQ-011
- **Design inputs**: [requirements.md](./requirements.md), [architecture.md](./architecture.md), [design-review.md](./design-review.md)
- **Description**: Verify the end-to-end feature behavior across cart, checkout, payment simulation, and review boundaries. Payment fields must remain in memory only, and the feature must not emit card data to storage, console, or outbound requests.
- **Tasks**:
  - [x] T009 [US1] [Plan:1.5] Add privacy-focused assertions to checkout tests: no payment data in local/session storage, console output, or outbound requests.

#### Step 6 (Plan item 1.6): User-facing documentation

- **Requirements**: REQ-012
- **Design inputs**: [requirements.md](./requirements.md), [architecture.md](./architecture.md)
- **Description**: Explain the checkout flow, dummy-only behavior, supported test cards, privacy limitations, and how to run tests in `README.md`. Do not imply that this is a real payment system.
- **Tasks**:
  - [x] T010 [US1] [Plan:1.6,5.1] Update `README.md` with checkout usage, the four documented demo-card outcomes, and local validation commands.

### Phase 6 — Code review and remediation

#### Step 7 (Plan items 3.1-3.2): Independent review and scoped fixes

- **Requirements**: REQ-004, REQ-008, REQ-009, REQ-011, REQ-013, REQ-014
- **Design inputs**: All Phase 5 code and tests; approved requirements and design decisions.
- **Description**: Review the implementation against the approved requirements, privacy constraints, design decisions, and project conventions. Record findings, then fix only confirmed issues within scope.
- **Tasks**:
  - [x] T011 [Plan:3.1] Review the checkout diff and record evidence-based findings in `design-review.md` or the designated review report.
  - [x] T012 [Plan:3.2] Remediate accepted review findings in the affected checkout implementation/tests and rerun their focused tests.

### Phase 7 — Verification and Copilot SDLC enablement

#### Step 8 (Plan item 2.1): Phase instructions and human approval ledger

- **Requirements**: REQ-013, REQ-014
- **Design inputs**: [copilot/enablement-requirements.md](./copilot/enablement-requirements.md), the approved requirements/architecture/design review/plan.
- **Description**: Keep `.github/copilot-instructions.md` as project-wide rules and add `copilot/phase-approvals.md` as the auditable human gate ledger. Record the approvals already granted and require an explicit approval before transitioning to each subsequent phase.
- **Tasks**:
  - [x] T013 [Plan:2.1] Update `.github/copilot-instructions.md` and create `copilot/phase-approvals.md` with phase scope, evidence, approval status, and next-phase authorization fields.

#### Step 9 (Plan items 2.2-2.3): Native Copilot prompts, agents, and skills

- **Requirements**: REQ-013, REQ-014
- **Design inputs**: [copilot/enablement-requirements.md](./copilot/enablement-requirements.md); existing `copilot/prompts/`, `copilot/agents/`, and `copilot/skills/` reference material.
- **Description**: Make assets discoverable as native GitHub Copilot customizations under `.github/`; retain or update `copilot/README.md` and the existing `copilot/` material as an index, not as competing copies. Include explicit inputs, outputs, human gate checklists, and boundaries in each relevant asset.
- **Tasks**:
  - [x] T014 [Plan:2.2] Create eight portable phase prompts under `.github/prompts/` for requirements, architecture, design review, implementation planning, implementation, review, verification/testing, and release/PR.
  - [x] T015 [Plan:2.3] Create native `.github/agents/*.agent.md` files for the analyst, architect, developer, QA, and release/docs roles, using the existing role material.
  - [x] T016 [Plan:2.3] Create at least five focused `.github/skills/<name>/SKILL.md` playbooks for Gherkin, safe multi-step forms, RTL flow tests, payment-data privacy, and PR preparation.

#### Step 10 (Plan items 2.4-2.5): H1 hooks, GitHub templates, and MCP usage guidance

- **Requirements**: REQ-015, REQ-016, REQ-017
- **Design inputs**: [copilot/enablement-requirements.md](./copilot/enablement-requirements.md), existing `package.json`, `.github/ISSUE_TEMPLATE/`, `.github/pull_request_template.md`, and workspace `.vscode/mcp.json`.
- **Description**: Complete Husky H1 behavior with staged-file Prettier/ESLint and pre-push tests. Keep GitHub issue/PR templates discoverable and document the existing GitHub MCP setup and safe PR workflow without adding credentials or claiming workspace-level config is repository-owned.
- **Tasks**:
  - [x] T017 [Plan:2.4] Update `package.json` Husky/lint-staged configuration to cover staged `.ts`/`.tsx` files and run the canonical test command on pre-push; verify existing generated hook setup.
  - [x] T018 [Plan:2.5] Review/update `.github/pull_request_template.md`, `.github/ISSUE_TEMPLATE/`, `copilot/README.md`, and `copilot/mcp/` documentation to cover asset usage, required evidence, and the existing GitHub MCP PR workflow without secrets.

#### Step 11 (Plan item 4.1): Browser E2E and runtime/CI compatibility

- **Requirements**: REQ-010, REQ-012, REQ-015, REQ-018
- **Design inputs**: [requirements.md](./requirements.md), [architecture.md](./architecture.md), this plan's Testing Strategy.
- **Description**: Add Playwright Chromium browser tests for real rendered journeys. The existing Node 14 project/CI target is incompatible with current supported Playwright releases; align the project runtime and CircleCI to Node 22 LTS. This runtime/CI change is an explicit Phase 4 approval item and must not be made before plan approval.
- **Tasks**:
  - [ ] T019 [Plan:4.1] Add `@playwright/test`, Playwright configuration, and three browser journeys under `e2e/`; add canonical E2E scripts and align `.nvmrc`, `package.json` engines, and `.circleci/config.yml` to Node 22. Preserve and integrate any pre-existing lockfile changes.
    - **Partial:** Node 22.23.1 and CircleCI `cimg/node:22.23` alignment is complete, and three manual browser flows passed. Repeatable Playwright specs/configuration were not created because the exact `JSTS Playwright Spec Author` child could not be invoked; see `runtime-validation-report.md`.

#### Step 12 (Plan item 4.2): Run verification and capture evidence

- **Requirements**: REQ-008, REQ-009, REQ-010, REQ-011, REQ-012, REQ-015, REQ-018
- **Design inputs**: This plan's Testing Strategy and the approved requirements.
- **Description**: Run the application and all planned test tiers independently. Run full Jest/RTL, Playwright, production build, and changed-file lint. Capture exact commands, exit codes, pass/fail/skip counts, startup signal, and any per-capability gaps. The current repository-wide lint baseline has unrelated errors; do not silently claim it passes or modify unrelated files without approval.
- **Tasks**:
  - [ ] T020 [Plan:4.2] Run the canonical unit/component suite, Playwright Chromium suite, production build, and targeted ESLint for changed files; capture actual exit codes and counts in `runtime-validation-report.md`.
    - **Partial:** Unit/component tests, build, changed-file ESLint, startup, and manual browser journeys passed. The checked-in Playwright suite was not created or run; see `runtime-validation-report.md`.
  - [x] T021 [Plan:4.2] Verify pre-commit and pre-push hooks on the changed files/feature suite; report any hook or baseline limitation in `runtime-validation-report.md`.

### Phase 8 — Pull request readiness

#### Step 13 (Plan item 5.1): Prepare the PR package

- **Requirements**: REQ-012, REQ-016, REQ-019
- **Design inputs**: Approved implementation, review findings, and [runtime-validation-report.md](./runtime-validation-report.md).
- **Description**: Assemble the PR summary, requirements mapping, test evidence, risks, rollout/rollback notes, and known baseline limitations. Confirm branch/repository and all target details before using GitHub MCP.
- **Tasks**:
  - [x] T022 [Plan:5.1] Complete the PR template and verify the feature branch, diff, test evidence, documentation, and known limitations; do not create the PR yet.
    - **Completed:** PR title/body and evidence are recorded in `copilot/phase-approvals.md`. The user confirmed `main` as the base branch. Task-owned changes were committed and pushed to `feature/checkout` after explicit authorization; pre-existing local artifacts were excluded.

#### Step 14 (Plan item 5.2): Create the PR only after separate authorization

- **Requirements**: REQ-019
- **Design inputs**: Approved PR package and explicit user authorization to create a PR.
- **Description**: Use the configured GitHub MCP server to create the PR only after the user separately confirms. If repository/branch/target details are unclear or MCP is unavailable, stop and ask rather than guessing.
- **Tasks**:
  - [x] T023 [Plan:5.2] After explicit authorization, create the PR with GitHub MCP and record the PR URL and resulting status in `copilot/phase-approvals.md`.
    - **Completed:** PR [#1](https://github.com/Syedmohammadmusharaaf/react-shopping-cart/pull/1) is open from `feature/checkout` to `main`.

### Phase 9 — Post-PR validation and merge

#### Step 15: Validate the open PR

- **Requirements**: REQ-012, REQ-019
- **Description**: Re-read the live PR head/base, GitHub check runs and commit statuses, reviews/comments, mergeability, and local test/build/lint evidence. Report passing, failing, absent, and waived checks distinctly.
- **Tasks**:
  - [ ] T024 Validate PR #1 against the current head; rerun required local tests/build and record GitHub status/review evidence in `runtime-validation-report.md`.
    - **Current result:** At head `2ceb288ccbb1e6eebd5e3b45a02f634b149e9591`, pre-push Jest/RTL passed (22 suites, 51 tests, 12 snapshots). `npm run build` passed at preceding docs-only commit `065f7a5`; no application source changed between it and the current head. Whole-tree lint reports the established 7-error/2-warning baseline. GitHub reports 0 check runs, 0 commit statuses, 0 reviews, and 0 review threads; combined status is pending and `mergeable_state` is `unknown`. Validation remains blocked.

#### Step 16: Human approval and merge

- **Requirements**: REQ-019
- **Description**: Present the complete PR validation report and wait for explicit user approval naming PR #1 and `main`. A previous approval to create the PR does not authorize merging it.
- **Tasks**:
  - [ ] T025 Obtain explicit post-validation user approval to merge PR #1. Do not merge while required CI checks or reviews are missing/failing.
  - [ ] T026 After approval and successful required gates, merge PR #1 via GitHub MCP, then verify GitHub reports it merged and that `main` contains the merge commit. Record the merge URL/commit and final status.

### Phase 10 — Post-merge cleanup

#### Step 17: Inventory cleanup candidates

- **Description**: Identify potentially unused code through reference/import/config/script/test searches and runtime/build evidence. Classify candidates; do not delete anything during inventory.
- **Tasks**:
  - [ ] T027 Produce a candidate report listing exact paths, evidence of non-use, removal risk, and validation plan. Exclude user-provided, ignored/untracked, generated, and unrelated files by default.
  - [ ] T028 Obtain user approval for the exact deletion list before removing any file. Perform approved removals on a separate cleanup branch and PR, not directly on `main`.
  - [ ] T029 Validate the cleanup PR, present results, obtain separate merge approval, merge only after required checks/reviews pass, and verify the resulting `main` revision.

## Project Structure

```text
react-shopping-cart/
├── .github/
│   ├── agents/                       # Native Copilot role agents
│   ├── prompts/                      # Native Copilot phase prompts
│   ├── skills/                       # Native Copilot playbooks
│   ├── ISSUE_TEMPLATE/               # Existing issue templates, verified/updated
│   ├── copilot-instructions.md       # Project-wide Copilot guidance
│   └── pull_request_template.md      # Required PR evidence and checklist
├── .circleci/config.yml              # Node 22 CI alignment, after approval
├── .nvmrc                            # Node 22, after approval
├── copilot/
│   ├── phase-approvals.md            # Human gate evidence
│   ├── mcp/                          # Workspace MCP usage and safe PR guidance
│   └── enablement-requirements.md    # Enablement acceptance criteria
├── checkpoints/
│   ├── spec-to-plan.yaml
│   └── plan-to-tasks.yaml
├── e2e/                              # Three Playwright browser journeys
├── src/
│   ├── components/Cart/              # Cart drawer integration
│   ├── components/Checkout/          # Existing flow, tests, and checkout styles
│   ├── contexts/cart-context/        # Cart clear operation
│   ├── domain/                       # Payment simulation
│   └── utils/checkoutValidators.ts   # Existing validation module, extended
├── impl-plan.md
├── requirements.md
└── runtime-validation-report.md      # Generated during Phase 7
```

## Testing Strategy

- **appType**: SPA (React; client-side state and rendered checkout UI).
- **Critical user journeys**:
  1. Add products, open checkout, complete contact/payment/review, receive approved demo result, and verify cart is cleared.
  2. Submit a documented decline card, verify the cart and order remain, retry with an approved card, and verify the final result uses the confirmed order snapshot.
  3. Enter malformed or unsupported card data and verify progression/simulation is blocked with accessible field errors.
  4. Close and reopen the cart during checkout, verify entered progress remains in memory, and verify cart changes update the paused summary.
  5. Complete a checkout at a narrow viewport using keyboard navigation and verify visible, announced status/errors.
- **primaryValidationStack**: Jest/React Testing Library unit and component/integration tests plus Playwright Chromium against the running SPA. Run the existing canonical Jest command first, then `npm run test:e2e`, then `npm run build` and changed-file ESLint.
- **fallbackMatrix**:
  - `infra-tier`: No database, broker, cache, or remote checkout service exists; no Docker-backed infrastructure is applicable. Use the existing in-memory app/cart behavior and local test fixtures. Docker unavailability does not change the browser tier.
  - `browser-tier`: Playwright Chromium is primary; prerequisite is supported Node.js and successful browser installation. Node 20.19 is present locally but current project/CI targets Node 14, so this plan proposes aligning to Node 22 LTS and installing Chromium. Do not silently substitute component tests if Playwright installation fails; record the exact error and obtain an explicit decision on the gap.
- **Environment requirements**:
  - Node 22 for the approved project/CI target; npm; outbound HTTPS for dependency/browser installation.
  - Chromium browser binaries installed through Playwright.
  - `npm start` serves the SPA on its configured local port; readiness is the start/listening output plus a successful page response.
  - Docker is not required because the app has no external infrastructure.
- **knownGaps**:
  - The payment processor is simulated; no real authorization, settlement, or processor integration is tested.
  - No backend/API or database exists, so persistence and network boundary checks are not applicable except assertions that payment details are not persisted or sent.
  - If Playwright/Chromium installation fails, browser rendering and browser behavior remain unverified; document the exact failed command/output and stop for a gate decision rather than hiding the gap.
- **Test data strategy**: Use existing local product fixtures and deterministic documented dummy cards. Create cart state per test, avoid real personal/payment data, clear or reload between browser tests, and assert test-generated payment data does not enter storage, logs, or requests.
- **Acceptance criteria**:
  - Each of the five journeys above has runnable coverage; the three Playwright specs exercise complete multi-step user flows, not endpoint probes.
  - Unit/component tests, Playwright, build, and changed-file lint each have exit code 0; report counts and commands. Any non-zero exit is FAIL unless explicitly waived by a named artifact.
  - A full-project lint run must be reported honestly: baseline exit code 1 with 7 existing errors and 2 warnings in unrelated files. Do not claim global lint PASS until those issues are separately approved and resolved.
  - No payment data is stored, logged, or transmitted; decline preserves the cart; approval clears it only after the final order snapshot is made.
- **Validation review expectations**: Check exact exit codes and counts, environment evidence per capability, all critical journeys, browser screenshots/report as available, no payment data leakage, and every limitation/deviation. Startup failure is fail-fast. Test code may be fixed, but runtime/product changes discovered by validation return to implementation and require the appropriate phase gate.
- **Unit/integration test infrastructure**:
  - Use the repository's existing Jest/RTL setup for pure validation/simulation and cart/checkout component flows; no new backend test server or external service mock is required.
  - Use Playwright with a local SPA server for browser behavior, actual responsive layout, focus, and keyboard flows.
  - Add three Playwright specs: successful checkout, decline-and-retry, and invalid/unsupported card prevention plus close/reopen behavior.
  - Every implementation task runs its targeted tests and reports pass/fail/skip counts. Phase 7 runs the complete canonical command and Playwright independently.
- **Legacy test assets**: Discovered existing Jest/RTL tests, including `src/components/Cart/Cart.checkout.test.tsx` and `src/components/Checkout/CheckoutFlow.test.tsx`. No existing Playwright/Cypress browser suite was identified. Migration decision: not applicable; retain and extend the Jest/RTL tests, add Playwright specs for browser-only coverage.

## Requirement Mapping

| REQ ID  | Description                                                           | Plan Items         | Implementation Evidence                                                                     |
| ------- | --------------------------------------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------- |
| REQ-001 | Checkout entry and empty-cart prevention                              | 1.2, 1.3           | `src/components/Cart/Cart.tsx`; cart and checkout tests                                     |
| REQ-002 | Step progression and in-memory state preservation                     | 1.3, 1.4           | `src/components/Cart/Cart.tsx`; `src/components/Checkout/CheckoutFlow.tsx`; tests           |
| REQ-003 | Contact and shipping details                                          | 1.4                | `src/components/Checkout/CheckoutFlow.tsx`; `CheckoutFlow.test.tsx`                         |
| REQ-004 | Strict supported dummy-card allow-list                                | 1.1, 1.4           | `src/utils/checkoutValidators.ts`; `src/utils/checkoutValidators.test.ts`                   |
| REQ-005 | Accurate order summary and review                                     | 1.3, 1.4           | `Cart.tsx`; `CheckoutFlow.tsx`; cart/flow tests                                             |
| REQ-006 | Deterministic approval/decline outcomes                               | 1.1, 1.4           | `src/domain/paymentSimulation.ts`; `paymentSimulation.test.ts`; flow tests                  |
| REQ-007 | Decline retry and cart-state behavior                                 | 1.2, 1.3           | Cart context hooks; cart/flow tests                                                         |
| REQ-008 | Payment-data privacy                                                  | 1.1, 1.5, 3.1, 4.2 | Validation/simulation code; privacy assertions; review and runtime report                   |
| REQ-009 | Accessible checkout and error states                                  | 1.4, 3.1, 4.1      | Checkout markup/styles; RTL and Playwright tests                                            |
| REQ-010 | Responsive checkout UI                                                | 1.4, 4.1           | Checkout styles; Playwright narrow-viewport journey                                         |
| REQ-011 | Maintainable and testable implementation                              | 1.4, 3.1, 3.2, 4.2 | Domain functions, focused tests, review report                                              |
| REQ-012 | Tests, lint/build evidence, and README                                | 1.6, 4.1, 4.2, 5.1 | `README.md`; test/build commands; `runtime-validation-report.md`                            |
| REQ-013 | Discoverable native Copilot instructions, prompts, agents, and skills | 2.1, 2.2, 2.3      | `.github/copilot-instructions.md`; `.github/prompts/`; `.github/agents/`; `.github/skills/` |
| REQ-014 | Explicit human approval at the end of each SDLC phase                 | 2.1, 2.2, 5.2      | `copilot/phase-approvals.md`; phase prompts and gate checklists                             |
| REQ-015 | H1 pre-commit staged checks and pre-push tests                        | 2.4, 4.1, 4.2      | `package.json`; Husky hooks; hook verification evidence                                     |
| REQ-016 | GitHub issue and PR templates with required evidence                  | 2.5, 5.1           | `.github/ISSUE_TEMPLATE/`; `.github/pull_request_template.md`                               |
| REQ-017 | Safe, accurate GitHub MCP usage guidance                              | 2.5, 5.2           | `copilot/mcp/`; existing workspace `.vscode/mcp.json`; PR creation record                   |
| REQ-018 | Supported browser E2E environment and CI alignment                    | 4.1, 4.2           | `e2e/`; Playwright config; `.nvmrc`; `package.json`; `.circleci/config.yml`                 |
| REQ-019 | PR readiness with evidence and separate creation authorization        | 5.1, 5.2           | PR template, validation report, approval ledger, GitHub PR URL                              |

## Complexity Tracking

| Violation                        | Why Needed                                                                                                                                                                      | Simpler Alternative Rejected Because                                                                                                         |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Node 22 runtime and CI alignment | Current project/CI Node 14 target is incompatible with supported current Playwright tooling; Node 22 keeps the required browser tier viable and moves off the obsolete runtime. | Keeping Node 14 prevents use of supported Playwright releases; using component tests alone would not satisfy browser validation of this SPA. |

## Phase 4 approval gate

Approved by the user on 2026-12-02. The user confirmed Jest/React Testing Library plus Playwright browser E2E, approved the Node 22 alignment for the browser-test environment, and chose to keep unrelated repository-wide lint debt documented rather than expand scope. Phase 8 PR creation still requires separate explicit user authorization.

## Phase 5 implementation gate

Implementation evidence is recorded in [batch-report.yaml](./batch-report.yaml) and [checkpoints/tasks-to-impl.yaml](./checkpoints/tasks-to-impl.yaml). T001-T010 are complete. Full Jest/RTL passed (22 suites, 51 tests, 12 snapshots); production build, changed-file ESLint, and Prettier checks passed. The repository-wide lint baseline remains 7 unrelated errors and 2 warnings. No API endpoint contract applies to this client-only checkout. Playwright E2E remains planned for Phase 7. **Approved by the user on 2026-12-02 to proceed to Phase 6.**

## Phase 6 code-review gate

Review findings and remediation are recorded in [design-review.md](./design-review.md). T011-T012 are complete; the strict card-number whitespace edge case is fixed and covered, and privacy assertions now cover fetch and XMLHttpRequest. Final validation passed: 22 Jest suites, 51 tests, 12 snapshots; production build; changed-file ESLint; and Prettier. The repository-wide lint baseline remains unchanged. **Approved by the user on 2026-12-02 to proceed to Phase 7.**

## Phase 7 verification and enablement gate

Copilot assets, Node 22 alignment, H1 hooks, and GitHub templates are implemented. Runtime and hook evidence is recorded in [runtime-validation-report.md](./runtime-validation-report.md). The full Jest suite, production build, HTTP probe, changed-file ESLint, Prettier, both hooks, and three manual browser E2E flows passed; whole-tree lint remains at its existing baseline. The planned repeatable Playwright suite/configuration remains missing, so T019/T020 are partial/incomplete under the user's explicit waiver. **Approved by the user on 2026-12-02 to accept manual browser evidence, waive the planned Playwright suite for this capstone, and proceed to Phase 8 PR readiness. This does not authorize creating a PR.**

## Approval history

| Phase                           | Status               | Evidence                                                                                                                           |
| ------------------------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| 1 — Requirements                | Approved             | User approved requirements; strict dummy-card allow-list clarification recorded in `requirements.md`.                              |
| 2 — Architecture                | Approved             | User approved the architecture and lifecycle decisions recorded in `architecture.md`.                                              |
| 3 — Design review               | Approved             | User approved design-review findings and revisions recorded in `design-review.md`.                                                 |
| 4 — Implementation plan         | Approved             | User approved the plan on 2026-12-02, confirmed Jest/RTL plus Playwright, and kept unrelated lint debt documented.                 |
| 5 — Implementation              | Approved             | User approved the evidence and authorized Phase 6 on 2026-12-02.                                                                   |
| 6 — Code review                 | Approved             | User approved the review evidence and authorized Phase 7 on 2026-12-02.                                                            |
| 7 — Verification and enablement | Approved with waiver | User accepted manual browser E2E evidence, waived the planned Playwright suite, and authorized Phase 8 PR readiness on 2026-12-02. |
| 8 — PR readiness                | In progress          | PR-package preparation only; creating a PR remains unauthorized.                                                                   |
