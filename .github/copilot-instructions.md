# GitHub Copilot Instructions (Repository)

## Mission
Assist in delivering changes via an **AI-assisted SDLC** workflow while enforcing **human-in-the-loop approvals** at each phase.

## Non-negotiables
- Do **not** proceed to the next SDLC phase without explicit user approval.
- Use AI **only when it adds value** (analysis, code generation, test scaffolding, review checklists). Prefer simple/manual edits otherwise.
- Do not invent project-specific facts. When uncertain, ask clarifying questions.

## Project conventions
- Tech: React + TypeScript (CRA), Styled Components.
- Tests: Jest + React Testing Library.
- Formatting: Prettier.
- Linting: ESLint.

## Secure defaults / privacy
- Never log sensitive information (e.g., payment fields).
- Do not persist sensitive information to localStorage/sessionStorage.
- Validate inputs and provide safe error messages (do not echo secrets).

## Quality bar
- Must keep changes minimal and coherent.
- Add tests for new behavior.
- Ensure `npm run lint`, `npm test -- --watchAll=false`, and `npm run build` pass.

## Required artifacts (capstone)
Maintain/produce:
- `requirements.md`
- `architecture.md`
- `design-review.md`
- `impl-plan.md`

Additionally, maintain Copilot enablement assets under:
- `.github/`
- `copilot/`

## Commands
- Install: `npm install`
- Test: `npm test -- --watchAll=false`
- Lint: `npm run lint`
- Build: `npm run build`

## Review checklist (always)
- No sensitive logging
- Deterministic behavior for dummy-card mapping
- Decline paths preserve cart
- Success path clears cart
- Accessibility: labels + keyboard navigation
