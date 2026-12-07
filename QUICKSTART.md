# 🚀 Quick Start: 10-Phase AI-SDLC Workflow

## For Any New User Story

```bash
# 1️⃣ AI Agents Handle Phases 1-8
# - Requirements Analysis
# - Architecture Design  
# - Design Review
# - Implementation Planning
# - Code Implementation
# - Code Review
# - Verification & Testing
# - PR Creation
# (Executed via Copilot agents automatically)

# 2️⃣ Validate & Merge PR (Phase 9)
./scripts/phase-9-merge.sh <PR_NUMBER>

# Example:
./scripts/phase-9-merge.sh 42

# 3️⃣ Cleanup Artifacts (Phase 10)
./scripts/phase-10-cleanup.sh --artifacts --modernize

# ✅ Done! Feature is production-ready
```

## Phase 9: One-Line Commands

| Task | Command |
|------|---------|
| Validate & merge PR locally | `./scripts/phase-9-merge.sh 42` |
| Use GitHub Actions | `gh workflow run phase-9-pr-merge.yml -f pr_number=42` |
| Check PR status | `gh pr view 42` |
| View merge status | `gh pr status` |

## Phase 10: Cleanup Options

| Cleanup Type | Command |
|--------------|---------|
| Remove doc files | `./scripts/phase-10-cleanup.sh --artifacts` |
| Remove modernize folder | `./scripts/phase-10-cleanup.sh --modernize` |
| Remove everything | `./scripts/phase-10-cleanup.sh --artifacts --modernize` |
| Use GitHub Actions | `gh workflow run phase-10-cleanup.yml -f cleanup_artifacts=true -f cleanup_modernize=true` |

## Workflow Files Location

```
react-shopping-cart/
├── .github/
│   ├── workflows/
│   │   ├── phase-9-pr-merge.yml       ← GitHub Actions Phase 9
│   │   └── phase-10-cleanup.yml       ← GitHub Actions Phase 10
│   └── prompts/
│       ├── 09-post-pr-validation-merge.prompt.md
│       └── 10-post-merge-cleanup.prompt.md
├── scripts/
│   ├── phase-9-merge.sh               ← Local Phase 9
│   └── phase-10-cleanup.sh            ← Local Phase 10
├── WORKFLOW-AUTOMATION.md             ← Full documentation
└── QUICKSTART.md                      ← This file
```

## Status Check

```bash
# Check if all tests pass
npm test -- --watchAll=false

# Check if build works
npm run build

# Check git status
git status

# View recent commits
git log --oneline -5
```

## Typical Flow Timeline

| Step | Time | Command |
|------|------|---------|
| Feature branch created | T+0 | AI Agents start |
| Implementation complete | T+1-2 hours | Phase 1-8 automatic |
| PR created | T+1-2 hours | Automated |
| Phase 9 validation starts | T+2-3 hours | `./scripts/phase-9-merge.sh <PR>` |
| PR merged to main | T+2-5 min | Automatic |
| Phase 10 cleanup starts | T+5 min | `./scripts/phase-10-cleanup.sh --artifacts --modernize` |
| **Ready for production** | **T+8-10 min** | ✅ Complete |

## If Something Fails

```bash
# Phase 9 fails?
npm test -- --watchAll=false  # Debug tests
npm run build                 # Debug build
# Fix and re-run: ./scripts/phase-9-merge.sh <PR>

# Phase 10 fails?
git status                    # See what changed
git log --stat -1             # See last commit
git revert HEAD               # Undo cleanup if needed
# Fix and re-run: ./scripts/phase-10-cleanup.sh --artifacts --modernize
```

## Important Notes

✅ **All 10 phases now automated**
- Phases 1-8: AI agents (existing)
- Phase 9: New (validation & merge)
- Phase 10: New (cleanup)

✅ **Dynamic for any user story**
- Just provide new requirements
- Agents run full workflow automatically
- Complete in 2-3 hours

✅ **Multiple execution options**
- Local scripts (best for dev)
- GitHub Actions (best for CI/CD)
- Manual trigger via CLI

✅ **Safety & Quality**
- Tests validate before/after
- Build verified
- Code quality checked
- User confirmation for cleanup

---

**Next Step:** Create new feature branch and run full workflow!

For detailed documentation, see: [WORKFLOW-AUTOMATION.md](./WORKFLOW-AUTOMATION.md)
