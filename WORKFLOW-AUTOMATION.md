# AI-SDLC Complete Workflow Automation Guide

## Overview

This project implements a **10-phase AI-assisted Software Development Lifecycle (SDLC)** workflow that automates the journey from requirements to production-ready code. All phases are now complete and repeatable for any user story.

## 🎯 Workflow Phases

| Phase | Name | Status | Trigger |
|-------|------|--------|---------|
| 1 | Requirements Analysis | ✅ Complete | AI Agent |
| 2 | Architecture Design | ✅ Complete | AI Agent |
| 3 | Design Review | ✅ Complete | AI Agent |
| 4 | Implementation Planning | ✅ Complete | AI Agent |
| 5 | Code Implementation | ✅ Complete | AI Agent |
| 6 | Code Review | ✅ Complete | AI Agent |
| 7 | Verification & Testing | ✅ Complete | Automated |
| 8 | PR Creation | ✅ Complete | AI Agent |
| 9 | PR Validation & Merge | ✅ **NEW** | Manual or GitHub Actions |
| 10 | Post-Merge Cleanup | ✅ **NEW** | Manual or GitHub Actions |

## ⚙️ Phase 9: PR Validation & Merge

### Purpose
Automatically validates all merged code meets quality standards before merging to production.

### What It Does
1. ✅ Runs full test suite (51+ tests)
2. ✅ Builds production artifact
3. ✅ Runs ESLint quality checks
4. ✅ Merges PR to main branch

### Execution Methods

#### Option A: GitHub Actions (Recommended for CI/CD)
```bash
# Trigger via GitHub Actions UI or CLI
gh workflow run phase-9-pr-merge.yml -f pr_number=<PR_NUMBER>
```

**Location:** `.github/workflows/phase-9-pr-merge.yml`

#### Option B: Local Execution
```bash
# Run Phase 9 locally
./scripts/phase-9-merge.sh <PR_NUMBER>

# Example:
./scripts/phase-9-merge.sh 42
```

**Location:** `scripts/phase-9-merge.sh`

### Success Criteria
- All tests pass (51/51)
- Production build completes without errors
- Code quality meets standards (ESLint pass)
- PR successfully merged to main
- Status: ✅ Green

### Failure Handling
If Phase 9 fails:
1. Review failure logs
2. Fix issues in feature branch
3. Push updates
4. Re-run Phase 9
5. Merge when all checks pass

## 🧹 Phase 10: Post-Merge Cleanup

### Purpose
Removes temporary artifacts and documentation from the production repository to maintain a clean codebase.

### What It Does
1. 🔍 Identifies cleanup candidates (docs, assessment folders)
2. 🧪 Runs validation before cleanup (tests + build)
3. ✅ Removes approved artifacts
4. 🔍 Verifies project integrity after cleanup
5. 💾 Commits changes to main

### Cleanup Scope
By default, Phase 10 can remove:
- **Capstone Documents:** `*.doc`, `*.docx` files
- **Assessment Artifacts:** `.github/modernize/` folder (optional)
- **Build Cache:** Temporary build files

### Execution Methods

#### Option A: GitHub Actions (Recommended)
```bash
# Cleanup all artifacts
gh workflow run phase-10-cleanup.yml \
  -f cleanup_artifacts=true \
  -f cleanup_modernize=true
```

**Location:** `.github/workflows/phase-10-cleanup.yml`

#### Option B: Local Execution
```bash
# Cleanup everything
./scripts/phase-10-cleanup.sh --artifacts --modernize

# Cleanup only documents
./scripts/phase-10-cleanup.sh --artifacts

# Cleanup only modernize folder
./scripts/phase-10-cleanup.sh --modernize
```

**Location:** `scripts/phase-10-cleanup.sh`

### Success Criteria
- Pre-cleanup validation passes (tests + build)
- Artifacts successfully removed
- Post-cleanup validation passes (tests + build)
- Changes committed to main
- Status: ✅ Green

### Safety Features
- ✅ User confirmation before removal
- ✅ Pre-removal validation (tests + build)
- ✅ Post-removal validation (tests + build)
- ✅ No data loss (uses `git rm`, commits changes)
- ✅ Easily reversible (can undo commit)

## 🚀 End-to-End Workflow Execution

### Complete Automated Flow
Execute all 10 phases for a new user story:

```bash
# Phase 1-8: AI-assisted agents handle requirements → PR creation
# (Existing workflow - runs via Copilot agents)

# Phase 9: Validate and merge PR
./scripts/phase-9-merge.sh <PR_NUMBER>

# Phase 10: Cleanup temporary artifacts
./scripts/phase-10-cleanup.sh --artifacts --modernize

# ✅ Ready for deployment!
```

### For CI/CD Pipeline
Trigger via GitHub Actions:

```yaml
# In your CI/CD workflow
- name: Phase 9 - PR Validation & Merge
  run: gh workflow run phase-9-pr-merge.yml -f pr_number=${{ env.PR_NUMBER }}

- name: Phase 10 - Cleanup
  run: gh workflow run phase-10-cleanup.yml -f cleanup_artifacts=true -f cleanup_modernize=true
```

## 📊 Dynamic Workflow for Any User Story

The workflow is designed to be **fully repeatable and dynamic** for any user story:

### How It Works
1. **Phase 1-4:** AI agents analyze requirements and design implementation
2. **Phase 5-8:** AI agents implement code and create PR
3. **Phase 9:** Automated validation and merge
4. **Phase 10:** Automated cleanup

### For Each New User Story
1. Create new feature branch from main
2. Provide user story to Copilot agents
3. Agents run Phases 1-8 automatically
4. Run Phase 9 when PR is ready: `./scripts/phase-9-merge.sh <PR_NUMBER>`
5. Run Phase 10 for cleanup: `./scripts/phase-10-cleanup.sh --artifacts --modernize`
6. ✅ Feature is now in production with clean repository

## 🔧 Configuration & Customization

### Phase 9 Settings
Edit `.github/workflows/phase-9-pr-merge.yml`:

```yaml
steps:
  - name: Run Tests
    run: npm test -- --watchAll=false --passWithNoTests
    # Customize test command here
  
  - name: Production Build
    run: npm run build
    # Customize build command here
  
  - name: ESLint Check
    run: npx eslint src --max-warnings=100
    # Customize linting here
```

### Phase 10 Settings
Edit `scripts/phase-10-cleanup.sh`:

```bash
# Add new artifact patterns
CANDIDATES+=("path/to/new/artifact")

# Or edit GitHub Actions workflow
# .github/workflows/phase-10-cleanup.yml
```

## 📋 Tracking & Approval

### Approval Log
All phase completions are recorded in:
- **Local:** `copilot/phase-approvals.md`

This file tracks:
- When each phase was completed
- By whom (user or Copilot)
- Status (success/failure)
- Any notes or issues

### Example Entry
```markdown
## User Story: Shopping Cart Checkout

### Phase 9: PR Validation & Merge
- **Date:** 2026-12-07 21:51 UTC
- **PR:** #42 - feat: multi-step checkout
- **Executor:** Copilot SDLC
- **Status:** ✅ Success
- **Notes:** 51/51 tests passed, build successful

### Phase 10: Post-Merge Cleanup  
- **Date:** 2026-12-07 21:52 UTC
- **Artifacts Removed:** 2 doc files, 1 modernize folder
- **Executor:** Copilot SDLC
- **Status:** ✅ Success
- **Notes:** All validation passed before and after cleanup
```

## 🛠️ Troubleshooting

### Phase 9 Issues

**Tests fail:**
```bash
npm test -- --watchAll=false
# Review test output and fix issues
# Re-run Phase 9: ./scripts/phase-9-merge.sh <PR_NUMBER>
```

**Build fails:**
```bash
npm run build
# Review build errors
# Fix and push to branch
# Re-run Phase 9
```

**Cannot merge PR:**
```bash
# Check PR status
gh pr view <PR_NUMBER>

# May need:
# - Code owner approval
# - Branch protection rule satisfaction
# - CI checks to pass
```

### Phase 10 Issues

**Cleanup fails:**
```bash
# Check git status
git status

# Review removed files
git log --name-status -1

# Revert if needed
git revert HEAD
```

**Validation fails after cleanup:**
```bash
# Project may have dependency on removed artifacts
# Review what was removed: git show HEAD --stat
# May need to restore and find alternative cleanup
```

## 📚 Documentation References

### Capstone Requirement Documents
- `requirements.md` - Functional & non-functional requirements
- `architecture.md` - System design & component architecture
- `design-review.md` - UI/UX and technical design
- `impl-plan.md` - Implementation strategy & task breakdown

### Workflow Prompts
- `.github/prompts/09-post-pr-validation-merge.prompt.md` - Phase 9 requirements
- `.github/prompts/10-post-merge-cleanup.prompt.md` - Phase 10 requirements

### Automation Scripts
- `scripts/phase-9-merge.sh` - Local Phase 9 execution
- `scripts/phase-10-cleanup.sh` - Local Phase 10 execution
- `.github/workflows/phase-9-pr-merge.yml` - GitHub Actions Phase 9
- `.github/workflows/phase-10-cleanup.yml` - GitHub Actions Phase 10

## ✅ Verification Checklist

Before deploying to production, verify:

- [ ] Phase 9 successfully merged PR to main
- [ ] All 51 tests pass
- [ ] Production build succeeds
- [ ] ESLint checks pass
- [ ] Phase 10 cleanup identified and removed artifacts
- [ ] Post-cleanup tests still pass
- [ ] Post-cleanup build still succeeds
- [ ] Git log shows cleanup commit
- [ ] Repository is clean and production-ready

## 🎓 Learning Resources

### Understanding the AI-SDLC
1. Each phase builds on previous phase output
2. AI agents automate analysis, design, and implementation
3. Automated tests validate at each stage
4. GitHub Actions enables continuous delivery
5. Local scripts provide manual execution option

### Extending the Workflow
To add a new phase or modify existing phases:
1. Update phase prompt in `.github/prompts/`
2. Create corresponding GitHub Actions workflow
3. Create local execution script
4. Test with Phase 1-10 on a new feature branch
5. Document in this guide

## 📞 Support

For issues or questions:
1. Check troubleshooting section above
2. Review workflow logs: `.github/workflows/`
3. Check Copilot conversation history
4. Review git commit messages for context

---

**Status:** ✅ **Complete & Ready for Production**

All 10 phases of the AI-SDLC workflow are implemented and tested. The workflow is fully repeatable and dynamic for any user story.

**Last Updated:** 2026-12-07
**Version:** 1.0
