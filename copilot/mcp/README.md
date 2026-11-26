# MCP (Model Context Protocol) — Integration Guidance (Generic)

This repo includes AI SDLC assets under `copilot/`. If you use MCP-enabled tooling, recommended MCP server categories are:

- **Repo context**: file tree, search, file read/write tools
- **Build/Test**: run `npm test`, `npm run lint`, `npm run build`
- **VCS/PR**: branch creation, commit, PR creation

## Principles
- Prefer least-privilege access (read-only for analysis, write for implementation).
- Do not expose secrets to the model.
- Log hygiene: do not forward sensitive logs.

## Wiring
Actual MCP configuration depends on your environment. Keep MCP server definitions in your secure local/dev environment (not committed), and document only the required capabilities.
