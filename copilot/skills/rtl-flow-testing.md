# Skill — Test a UI Flow with React Testing Library

## Practices
- Prefer `screen.getByRole`/`getByLabelText`.
- Avoid brittle snapshots for dynamic flows.
- Test success + failure outcomes.
- Assert state change via callbacks/context where appropriate.

## Checklist
- Uses accessible queries.
- Covers at least one negative path.
- Does not include sensitive values in snapshots.
