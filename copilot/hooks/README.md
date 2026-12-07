# Hooks Policy (H1)

Husky 4 reads hook commands from the `husky.hooks` section in `package.json`.
`lint-staged` runs Prettier and ESLint only on staged source files; it formats
staged documentation/configuration files. The pre-push hook runs the complete
Jest/RTL suite with `npm test -- --watchAll=false`.

## Verify locally

- Confirm `.git/hooks/pre-commit` and `.git/hooks/pre-push` are installed.
- Stage a disposable source file and run the pre-commit hook, then unstage and
  remove only that file.
- Run the pre-push hook directly to verify the test command. Do not push merely
  to test the hook.
- CI remains the source of truth for full lint, build, and browser validation.

Do not bypass hooks to hide a failure. The project has a documented baseline of
unrelated whole-tree ESLint errors; staged-file lint must still pass.
