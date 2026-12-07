# GitHub MCP guidance

The workspace provides GitHub MCP capabilities for repository and PR operations.
That configuration is workspace/environment-owned; do not copy it into this
project or commit tokens, endpoints, or other credentials.

## Safe workflow

1. Use read-only repository tools for discovery and review.
2. Before any write, confirm the repository, base branch, working branch, and
   final diff with the user.
3. Use GitHub MCP to create a PR only after the user separately and explicitly
   authorizes PR creation in Phase 8. Phase approval or PR preparation is not
   that authorization.
4. Report the resulting PR URL and status. Do not merge unless separately
   requested and authorized.
5. Never send payment fields, personal data, secrets, or sensitive logs to MCP.

The checkout application does not use MCP at runtime; MCP is only for the
development/release workflow.
