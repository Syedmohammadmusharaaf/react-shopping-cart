# AI-ASSISTED SDLC ORCHESTRATION - QUICK START GUIDE

## 🎯 Overview

The **AI-Assisted SDLC Orchestration Engine** automates all 10 phases of the software development lifecycle with **Human-In-The-Loop (HITL)** approval gates at each phase.

**Key Features:**

- ✅ **Dynamic workflow** for ANY user story (no manual file creation needed each time)
- ✅ **10-phase automation** from requirements to cleanup
- ✅ **HITL approval gates** at each phase for human oversight
- ✅ **Resumable workflows** (pause and resume at any point)
- ✅ **Comprehensive logging** for audit trail and debugging
- ✅ **Configuration-driven** orchestration
- ✅ **State management** with persistence across sessions

---

## 🚀 Quick Start

### 1. Prerequisites

```bash
# Ensure you have:
- Bash shell (macOS/Linux) or Git Bash (Windows)
- Node.js and npm installed
- Git configured with credentials
- GitHub token (optional, for API-based PR merge)
```

### 2. Run the Orchestration Engine

#### Simple way (interactive prompts):

```bash
cd react-shopping-cart
./scripts/run-sdlc-workflow.sh
```

Then answer the prompt:

```
Enter your user story: Add payment integration
```

#### Advanced way (with arguments):

```bash
# With specific user story
./scripts/run-sdlc-workflow.sh --user-story "Fix bug in checkout flow"

# With auto-approval (skip HITL gates)
./scripts/run-sdlc-workflow.sh --user-story "Optimize database queries" --auto-approve

# Resume from specific phase
./scripts/run-sdlc-workflow.sh --resume-from 5

# Skip specific phases
./scripts/run-sdlc-workflow.sh --user-story "My task" --skip-phases "7,8"
```

---

## 📋 10-Phase Workflow

### Phase 1: Requirements Analysis

Analyzes the user story and extracts:

- Functional requirements
- Non-functional requirements
- Success criteria
- **Output:** `requirements.md`

### Phase 2: Architecture Design

Designs the system:

- Component structure
- Data model
- Integration points
- **Output:** `architecture.md`

### Phase 3: Design Review

Reviews and validates:

- UI/UX design
- Technical feasibility
- Scalability
- **Output:** `design-review.md`

### Phase 4: Implementation Planning

Creates detailed plan:

- Task breakdown
- Effort estimation
- Sprint planning
- **Output:** `impl-plan.md`

### Phase 5: Code Implementation

Implements with TDD:

- Unit tests
- Features
- Running tests
- **Output:** `src/`, `tests/`

### Phase 6: Code Review

Automated quality checks:

- Linting
- Security scanning
- Performance analysis
- Coverage reporting
- **Output:** `review-comments.md`

### Phase 7: Verification & Testing

Final verification:

- All tests passing
- Build succeeds
- Coverage meets targets
- **Output:** `test-results.json`, `build/`

### Phase 8: PR Creation

Creates pull request:

- With description
- With evidence
- Linking requirements
- **Output:** Pull request created

### Phase 9: PR Validation & Merge ⭐

Validates and merges PR:

- Checks PR status
- Runs CI/CD
- Merges to main
- Deletes feature branch
- **Output:** `merged_to_main`

### Phase 10: Post-Merge Cleanup

Cleans up artifacts:

- Removes temporary files
- Removes modernize framework
- Updates documentation
- **Output:** `cleanup_committed`

---

## 🎮 HITL Approval Gates

At the end of each phase, you get interactive approval options:

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
APPROVAL GATE - Phase 5: Code Implementation
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Phase 5 completed: Code Implementation
Output: Code implementation completed - all tests passing (45/45)

Options:
  [1] ✓ Approve - Continue to next phase
  [2] ✗ Reject - Halt workflow and rollback
  [3] ? Request Changes - Add notes and re-run this phase
  [4] ⊗ Skip - Skip to next phase (not recommended)
  [5] ⊙ Pause - Save state and exit (workflow is resumable)
  [6] ✈ Abort - Exit workflow entirely

Enter choice [1-6]:
```

### Approval Gate Options:

| Option | Action            | Use Case                                      |
| ------ | ----------------- | --------------------------------------------- |
| **1**  | ✓ Approve         | Phase output is satisfactory, continue        |
| **2**  | ✗ Reject          | Phase output has issues, halt workflow        |
| **3**  | ? Request Changes | Need modifications, re-run this phase         |
| **4**  | ⊗ Skip            | Optional phase, skip to next (use cautiously) |
| **5**  | ⊙ Pause           | Need to attend to something, resume later     |
| **6**  | ✈ Abort           | Cancel entire workflow                        |

---

## 💾 Workflow State & Logging

### State Files Location

```
.sdlc-workflow/
├── orchestration-config.json      # Configuration definition
├── workflow-state.json             # Current workflow state
├── orchestration.log               # Complete audit log
├── cleanup-report.json             # Phase 10 cleanup details
└── cleanup-summary.md              # Phase 10 summary
```

### View Current State

```bash
# View workflow state
cat .sdlc-workflow/workflow-state.json | jq .

# View orchestration log
tail -f .sdlc-workflow/orchestration.log

# View cleanup report
cat .sdlc-workflow/cleanup-report.json | jq .
```

---

## 🔀 Resuming a Paused Workflow

If you paused the workflow at Phase 5:

```bash
# Resume from Phase 5
./scripts/run-sdlc-workflow.sh --resume-from 5
```

The orchestration engine will:

1. Load previous state from `.sdlc-workflow/workflow-state.json`
2. Skip completed phases (1-4)
3. Start execution from Phase 5 onwards

---

## 📊 Configuration

The orchestration is configuration-driven. Edit `.sdlc-workflow/orchestration-config.json` to customize:

```json
{
  "orchestration": {
    "phases": [
      {
        "phase_number": 1,
        "name": "Requirements Analysis",
        "executor": "ai-agent",
        "executor_config": {
          "agent_type": "copilot",
          "timeout_minutes": 30
        },
        "approval_required": true
      }
      // ... more phases
    ],

    "approval_gates": {
      "enabled": true,
      "timeout_seconds": 300,
      "default_action": "ask"
    },

    "quality_gates": {
      "enabled": true,
      "gates": [
        /* ... */
      ]
    }
  }
}
```

---

## 🔧 Integration with Copilot Agents

The orchestration engine integrates with Copilot AI agents for phases 1-8:

**Current Status:** Phases 1-8 are simulated (ready for Copilot integration)

To integrate with real Copilot agents, the scripts will:

1. Load prompt from `.github/prompts/{phase}.prompt.md`
2. Invoke Copilot agent with the prompt
3. Collect output artifacts
4. Present for HITL approval

**Phase Agent Mapping:**

- Phase 1: `copilot-requirements-analysis`
- Phase 2: `copilot-architecture-design`
- Phase 3: `copilot-design-review`
- Phase 4: `copilot-implementation-planning`
- Phase 5: `copilot-code-implementation`
- Phase 6: `copilot-code-review`
- Phase 7: `copilot-verification-testing` (automated: npm test/build)
- Phase 8: `copilot-pr-creation`
- Phase 9: Git/GitHub API merge (automated)
- Phase 10: Shell script cleanup (automated)

---

## ✅ Examples

### Example 1: Simple Workflow

```bash
./scripts/run-sdlc-workflow.sh --user-story "Add dark mode toggle"
```

Interactive prompts will guide you through all 10 phases with approval gates.

### Example 2: Auto-Approved Workflow

```bash
./scripts/run-sdlc-workflow.sh \
  --user-story "Fix typo in homepage" \
  --auto-approve
```

All phases complete without waiting for approval (useful for testing/CI).

### Example 3: Resume From Phase 7

```bash
./scripts/run-sdlc-workflow.sh --resume-from 7
```

Skips phases 1-6, starts from verification & testing.

### Example 4: Custom Configuration

```bash
./scripts/run-sdlc-workflow.sh \
  --user-story "Refactor API" \
  --config .sdlc-workflow/orchestration-config.json
```

Uses custom configuration file.

---

## 📈 Performance Tracking

The orchestration engine tracks phase durations against targets:

```
Target Duration: 130 minutes total

Phase Targets:
  1. Requirements    30 min
  2. Architecture    30 min
  3. Design Review   20 min
  4. Impl Planning   30 min
  5. Implementation  60 min
  6. Code Review     20 min
  7. Verification    15 min
  8. PR Creation     10 min
  9. PR Merge        10 min
 10. Cleanup         10 min
```

Actual durations are logged in `.sdlc-workflow/orchestration.log`.

---

## 🐛 Troubleshooting

### Issue: "Config file not found"

```bash
# Solution: Ensure .sdlc-workflow/orchestration-config.json exists
ls -la .sdlc-workflow/orchestration-config.json

# If missing, the config is auto-created
```

### Issue: "Phase failed - stopping workflow"

```bash
# Check the log for details
tail -50 .sdlc-workflow/orchestration.log

# Resume from that phase after fixing the issue
./scripts/run-sdlc-workflow.sh --resume-from [phase_number]
```

### Issue: "Tests failed" at Phase 7

```bash
# Check test output
npm test

# Fix the failing tests, then resume
./scripts/run-sdlc-workflow.sh --resume-from 7
```

### Issue: "PR merge failed" at Phase 9

```bash
# Check git status
git status

# Ensure main branch is up-to-date
git fetch origin main
git checkout main
git pull origin main

# Resume Phase 9
./scripts/run-sdlc-workflow.sh --resume-from 9
```

---

## 📚 Additional Resources

- **Full Configuration:** `.sdlc-workflow/orchestration-config.json`
- **Orchestration Script:** `scripts/run-sdlc-workflow.sh`
- **Phase 9 (PR Merge):** `scripts/phase-9-pr-merge.sh`
- **Phase 10 (Cleanup):** `scripts/phase-10-cleanup.sh`
- **Workflow State:** `.sdlc-workflow/workflow-state.json`
- **Audit Log:** `.sdlc-workflow/orchestration.log`

---

## 🎓 Key Concepts

### Configuration-Driven Orchestration

All workflow logic is defined in `orchestration-config.json`. No code changes needed to modify workflow behavior.

### HITL (Human-In-The-Loop)

At each phase completion, a human reviews the output and decides whether to:

- Approve and proceed
- Reject and halt
- Request changes and re-run
- Pause and resume later

### Phase Executors

Each phase is executed by one of three executor types:

- **ai-agent**: Copilot AI agent (phases 1-8)
- **automated**: npm scripts or shell scripts (phases 7, 9-10)
- **interactive**: User input collection (phases with user prompts)

### State Management

Workflow state is persisted in `.sdlc-workflow/workflow-state.json`:

```json
{
  "workflow_id": "...",
  "user_story": "...",
  "status": "in_progress",
  "phases": {
    "1": { "status": "completed", ... },
    "2": { "status": "in_progress", ... },
    ...
  }
}
```

---

## 🚦 Workflow Status Indicators

```
✅  Phase completed successfully
⏳  Phase in progress
⏭️   Phase skipped
❌  Phase failed
⏸️   Workflow paused
🔄  Workflow resumed
```

---

## 🎯 Next Steps

1. **Run your first workflow:**

   ```bash
   ./scripts/run-sdlc-workflow.sh --user-story "Your feature here"
   ```

2. **Review the state:**

   ```bash
   cat .sdlc-workflow/workflow-state.json | jq .
   ```

3. **Check the logs:**

   ```bash
   tail -f .sdlc-workflow/orchestration.log
   ```

4. **Customize the configuration:**
   Edit `.sdlc-workflow/orchestration-config.json` for your specific needs

5. **Integrate with Copilot agents:**
   The framework is ready for real agent integration via prompts

---

## 📞 Support

For issues or questions:

1. Check the troubleshooting section above
2. Review workflow logs in `.sdlc-workflow/orchestration.log`
3. Check workflow state in `.sdlc-workflow/workflow-state.json`
4. Review the orchestration config in `.sdlc-workflow/orchestration-config.json`

---

## 📝 Notes

- This orchestration engine is **configuration-driven** and **reusable** for ANY user story
- **No manual file creation** is needed each time—just provide the user story
- Workflows are **resumable** at approval gates
- All decisions and outputs are **logged** for audit trails
- **Quality gates** are enforced at critical phases
- **Performance tracking** helps optimize workflow duration

---

**Version:** 1.0  
**Last Updated:** 2026-12-10  
**Status:** Production Ready ✅
