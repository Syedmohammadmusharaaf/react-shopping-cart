# Hooks Policy (H1)

We use **Husky + lint-staged**.

## pre-commit
- Format staged files (Prettier)
- Lint staged files (ESLint)

## pre-push
- Run test suite (`npm test -- --watchAll=false`)

CI should still run full checks including build.
