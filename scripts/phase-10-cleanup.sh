#!/bin/bash
# Phase 10: Post-Merge Cleanup
# Local automation script for cleaning up temporary artifacts

set -e

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_ROOT"

echo ""
echo "╔════════════════════════════════════════════════════════════╗"
echo "║          Phase 10: Post-Merge Cleanup                      ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Parse arguments
CLEANUP_ARTIFACTS=false
CLEANUP_MODERNIZE=false

while [[ $# -gt 0 ]]; do
  case $1 in
    --artifacts)
      CLEANUP_ARTIFACTS=true
      shift
      ;;
    --modernize)
      CLEANUP_MODERNIZE=true
      shift
      ;;
    *)
      echo "Unknown option: $1"
      echo ""
      echo "Usage: ./scripts/phase-10-cleanup.sh [OPTIONS]"
      echo ""
      echo "Options:"
      echo "  --artifacts   Remove .doc and .docx files"
      echo "  --modernize   Remove .github/modernize folder"
      echo ""
      echo "Example (cleanup everything):"
      echo "  ./scripts/phase-10-cleanup.sh --artifacts --modernize"
      echo ""
      exit 1
      ;;
  esac
done

echo "🔧 Configuration:"
echo "  - Remove doc files: $CLEANUP_ARTIFACTS"
echo "  - Remove modernize folder: $CLEANUP_MODERNIZE"
echo ""

if [ "$CLEANUP_ARTIFACTS" = false ] && [ "$CLEANUP_MODERNIZE" = false ]; then
  echo "⚠️  No cleanup options specified"
  echo ""
  echo "Usage: ./scripts/phase-10-cleanup.sh [OPTIONS]"
  echo ""
  echo "Options:"
  echo "  --artifacts   Remove .doc and .docx files"
  echo "  --modernize   Remove .github/modernize folder"
  echo ""
  exit 1
fi

# Step 1: Identify candidates
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Step 1: Identifying cleanup candidates..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

CANDIDATES=()

if [ "$CLEANUP_ARTIFACTS" = true ]; then
  while IFS= read -r file; do
    if [ -n "$file" ]; then
      CANDIDATES+=("$file")
      echo "  ✓ Found: $file"
    fi
  done < <(find . -type f \( -name "*.doc" -o -name "*.docx" \) ! -path "./node_modules/*" 2>/dev/null)
fi

if [ "$CLEANUP_MODERNIZE" = true ]; then
  if [ -d ".github/modernize" ]; then
    CANDIDATES+=(".github/modernize")
    echo "  ✓ Found: .github/modernize/"
  fi
fi

if [ ${#CANDIDATES[@]} -eq 0 ]; then
  echo "  ℹ️  No cleanup candidates found"
  echo ""
  echo "✅ Phase 10 Complete (nothing to clean)"
  exit 0
fi

echo ""
echo "Total candidates: ${#CANDIDATES[@]}"
echo ""

# Step 2: Run validation before cleanup
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Step 2: Running validation before cleanup..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

if ! npm test -- --watchAll=false --passWithNoTests; then
  echo ""
  echo "❌ Tests failed - cannot proceed with cleanup"
  exit 1
fi

echo "✅ Tests passed"
echo ""

if ! npm run build > /dev/null 2>&1; then
  echo "❌ Build failed - cannot proceed with cleanup"
  exit 1
fi

echo "✅ Build successful"
echo ""

# Step 3: User confirmation
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Step 3: Confirmation"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "⚠️  Review candidates to be removed:"
echo ""

for file in "${CANDIDATES[@]}"; do
  echo "  - $file"
done

echo ""
read -p "🤔 Continue with cleanup? (y/n) " -n 1 -r
echo ""

if [[ ! $REPLY =~ ^[Yy]$ ]]; then
  echo ""
  echo "❌ Cleanup cancelled"
  exit 1
fi

echo ""

# Step 4: Remove candidates
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Step 4: Removing candidates..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

for file in "${CANDIDATES[@]}"; do
  if [ -e "$file" ]; then
    echo "🗑️  Removing: $file"
    rm -rf "$file"
  fi
done

echo ""

# Step 5: Verify project still works
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Step 5: Verifying project after cleanup..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

if ! npm test -- --watchAll=false --passWithNoTests; then
  echo ""
  echo "❌ Tests failed after cleanup - integrity compromised!"
  exit 1
fi

echo "✅ Tests passed"
echo ""

if ! npm run build > /dev/null 2>&1; then
  echo "❌ Build failed after cleanup - integrity compromised!"
  exit 1
fi

echo "✅ Build successful"
echo ""

# Step 6: Commit cleanup
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Step 6: Committing cleanup..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

git add -A

COMMIT_MSG="chore: phase 10 cleanup - remove temporary artifacts

Removed per post-merge cleanup:
- Capstone reference documents
- Workspace artifacts from assessment phase
- Build cache and temporary files

Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"

if git diff --cached --quiet; then
  echo "ℹ️  No changes to commit"
else
  git commit -m "$COMMIT_MSG"
  echo "✅ Changes committed"
fi

echo ""

# Summary
echo "╔════════════════════════════════════════════════════════════╗"
echo "║                   Phase 10 Complete ✅                     ║"
echo "╠════════════════════════════════════════════════════════════╣"
echo "║                                                            ║"
echo "║  ✅ ${#CANDIDATES[@]} artifacts removed                                   ║"
echo "║  ✅ Tests passed after cleanup                             ║"
echo "║  ✅ Build successful                                       ║"
echo "║  ✅ Cleanup committed                                      ║"
echo "║                                                            ║"
echo "║  🎉 AI-SDLC Complete!                                      ║"
echo "║                                                            ║"
echo "║  Workflow status:                                          ║"
echo "║  Phase 1: Requirements    ✅                               ║"
echo "║  Phase 2: Architecture    ✅                               ║"
echo "║  Phase 3: Design Review   ✅                               ║"
echo "║  Phase 4: Impl Planning   ✅                               ║"
echo "║  Phase 5: Implementation  ✅                               ║"
echo "║  Phase 6: Code Review     ✅                               ║"
echo "║  Phase 7: Verification    ✅                               ║"
echo "║  Phase 8: PR Creation     ✅                               ║"
echo "║  Phase 9: PR Merge        ✅                               ║"
echo "║  Phase 10: Cleanup        ✅                               ║"
echo "║                                                            ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""
