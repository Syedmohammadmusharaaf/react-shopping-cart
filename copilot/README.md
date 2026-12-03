# Copilot SDLC assets

This index separates active GitHub Copilot customizations from portable source
material:

- [Repository instructions](../.github/copilot-instructions.md) apply across
  this project.
- [Phase prompts](../.github/prompts/) are runnable, native prompts for the
  eight capstone phases plus post-PR validation/merge and cleanup.
- [Role agents](../.github/agents/) provide Analyst, Architect, Developer, QA,
  and Release/Docs responsibilities.
- [Native skills](../.github/skills/) contain repeatable focused playbooks.
- [`phase-approvals.md`](phase-approvals.md) records human gate evidence and
  separate PR authorization.
- [`../runtime-validation-report.md`](../runtime-validation-report.md) records
  Phase 7 validation evidence and the user's explicit Playwright-suite waiver.
- [`enablement-requirements.md`](enablement-requirements.md) remains the source
  checklist for this capstone.
- [`mcp/README.md`](mcp/README.md) documents safe use of workspace-provided
  GitHub MCP; it contains no credentials.
- [`hooks/README.md`](hooks/README.md) documents the H1 Husky policy.

The existing files in `copilot/prompts/`, `copilot/agents/`, and
`copilot/skills/` are reusable references. Active Copilot customizations are
the `.prompt.md`, `.agent.md`, and `SKILL.md` files under `.github/`.

## Workflow

Run one phase prompt at a time. Attach the approved source artifacts and
required evidence, review its deliverables, then obtain explicit user approval
before invoking the next phase. Phase 8 prepares and creates the PR only after
separate authorization. Phase 9 validates the live PR; merge is allowed only
after required checks/reviews pass and the user explicitly approves that PR.
Phase 10 inventories cleanup candidates first; exact file deletions require
user approval and use a separate cleanup PR.
