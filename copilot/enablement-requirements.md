# Copilot Enablement Requirements — AI-assisted SDLC assets

Traceability ID: **AISDLC-EPMCDMETST-73687-ENABLEMENT**

## 1. Purpose
This repository will include a reusable set of **GitHub Copilot enablement assets** to support an **AI-assisted SDLC workflow** aligned with the capstone steps:

1. Requirements
2. Architecture
3. Design review
4. Implementation plan
5. Implementation
6. Review
7. Verification/testing
8. Pull request

These assets must help contributors apply Copilot **efficiently** (only where it adds value) while enforcing **human approvals at each gate**.

## 2. In-scope

### 2.1 Repository folder structure for AI SDLC
Add a dedicated structure to store reusable Copilot assets:

- `.github/`
  - `copilot-instructions.md`
  - `pull_request_template.md`
  - `ISSUE_TEMPLATE/`
- `copilot/`
  - `prompts/` (phase prompts)
  - `agents/` (role prompts)
  - `skills/` (repeatable playbooks)
  - `hooks/` (documentation + rationale for hooks)
  - `mcp/` (MCP integration guidance; generic)

### 2.2 Copilot instructions
Create `.github/copilot-instructions.md` including:
- project conventions (TypeScript/React/CRA, Jest/RTL, ESLint/Prettier)
- secure defaults (no secrets in logs, no sensitive storage)
- minimal, reversible changes
- test expectations and local commands
- “approval gate” discipline

### 2.3 Reusable prompts
Provide prompts aligned to each SDLC phase:
- requirements prompt
- architecture prompt
- design review prompt
- implementation plan prompt
- implementation prompt
- testing prompt
- code review prompt
- release readiness + PR prompt

Prompts must be **portable** and avoid project-specific hallucinations.

### 2.4 Agents / role separation
Provide agent prompt templates for:
- Analyst
- Architect
- Developer
- QA
- Release/Docs

Each agent prompt must:
- specify outputs/artifacts
- list questions to ask
- include a gate approval checklist

### 2.5 Skills (playbooks)
Create short “skills” documents for common workflows:
- writing Gherkin AC
- building multi-step forms safely
- adding RTL tests for flows
- privacy/security review checklist (payment fields)
- PR preparation checklist

### 2.6 Templates
Add:
- `.github/pull_request_template.md` (with required sections: summary, rationale, testing evidence, risk, rollout/rollback, checklist)
- `.github/ISSUE_TEMPLATE/feature_request.yml`
- `.github/ISSUE_TEMPLATE/bug_report.yml`

### 2.7 Hooks (H1 policy)
Implement actual hooks using **Husky + lint-staged**:
- **pre-commit**: run Prettier + ESLint on staged files (fast)
- **pre-push**: run test suite (and optionally build if desired)
- CI remains the source of truth for full checks

## 3. Out of scope
- Organization-specific MCP servers or proprietary tooling (we will only document how to wire them)
- Automatic PR creation/merge bots (unless explicitly requested)

## 4. Acceptance criteria
- [ ] Folder structure exists as defined in 2.1
- [ ] Copilot instructions exist under `.github/`
- [ ] At least 8 phase prompts exist and are discoverable
- [ ] Agent templates exist for Analyst/Architect/Developer/QA/Release
- [ ] At least 5 skills/playbooks exist
- [ ] PR template and issue templates exist
- [ ] Husky is installed and enabled; `pre-commit` and `pre-push` hooks are active
- [ ] Hooks run successfully on a clean repo
- [ ] Documentation exists explaining how to use the assets

## 5. Non-functional requirements
- Assets must be readable, minimal, and consistent.
- Prompts must prefer asking clarifying questions over assumptions.
- Hooks must be fast enough for daily development.

## 6. Approval checklist (Enablement Gate A)
- [ ] Folder structure meets expectations
- [ ] Hook policy H1 implemented (pre-commit staged checks; pre-push tests)
- [ ] Templates included
- [ ] No org-specific MCP claims
