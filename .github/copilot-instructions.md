# Repository Copilot Instructions

## Mission and approval gates

Help deliver small, testable changes through the capstone's eight phases plus the post-PR validation/merge and cleanup phases documented in [`copilot/phase-approvals.md`](../copilot/phase-approvals.md). Stop at each human gate and present evidence before proceeding. Phase 8 PR creation, Phase 9 merge, and Phase 10 cleanup each require their own explicit user approval; approval for one action never authorizes another.

Use AI only where it adds value. Do not invent repository facts; inspect the code and ask when a decision changes scope or behavior.

## Project conventions

- React + TypeScript with Create React App and styled-components.
- Jest + React Testing Library for unit and component tests.
- ESLint and Prettier are the existing lint/format tools.
- Node.js 22.x is the supported project runtime; see `.nvmrc`, `package.json`, and CircleCI config.
- Follow existing imports, component patterns, localization, and accessible naming.

## Safety and privacy

- Never put secrets, card numbers, CVV, expiry, or personal data in logs, snapshots, fixtures, PR text, or telemetry.
- Payment fields are demo-only and must remain transient in component memory. Never persist them or send them in a request.
- Use only the four documented demo card numbers in tests. Do not ask for or enter real payment data.
- Validate user input and show safe errors without echoing sensitive values.
- Do not commit credentials or workspace-local MCP configuration.

## Change and test expectations

- Prefer precise, reversible changes; preserve unrelated worktree edits.
- Add focused tests for behavior changes and verify the actual requirement, not just compilation.
- Run `npm test -- --watchAll=false`, `npm run build`, and targeted ESLint for changed files.
- `npm run lint` is the canonical whole-tree lint command. The existing baseline has 7 unrelated errors and 2 warnings; report it honestly and do not expand scope to fix unrelated files without approval.
- `npm run format` is mutating. Do not use it as a check; use `npx prettier --check <files>` instead.
- Hooks provide fast staged-file checks and pre-push tests; CI remains the source of truth.
- Before merging a PR, verify its current base/head, CI checks, review state, merge conflicts, and local validation. A mergeable GitHub status alone is not approval. Never merge before the user explicitly approves the exact PR after reviewing the validation report.
- Treat cleanup as a separate, post-merge change. First provide evidence-backed candidate paths and references. Delete only exact paths the user approves; do not remove untracked, ignored, generated, user-provided, or unrelated files by assumption. Use a separate cleanup branch/PR and validate it independently.

## Capstone artifacts and customizations

Keep the requirements, architecture, design review, implementation plan, traceability checkpoints, validation evidence, and phase approvals consistent. Native Copilot prompts, agents, and skills live under `.github/`; `copilot/` is the human-readable index/reference material. See [`copilot/README.md`](../copilot/README.md).

## Always review

- Requirements and phase gate are explicit.
- Card fields are not logged, persisted, transmitted, or included in test snapshots.
- Approval clears the cart only after capturing the order; decline preserves the cart.
- Inputs, errors, focus, keyboard interaction, and responsive layout remain accessible.
- Report exact test/build/lint evidence and known limitations.
