#!/bin/bash

################################################################################
# PHASE 9: PR VALIDATION & MERGE
# Validates PR status and merges to main
################################################################################

set -e

REPO_OWNER="Syedmohammadmusharaaf"
REPO_NAME="react-shopping-cart"
PR_NUMBER="${1:-1}"
GITHUB_TOKEN="${GITHUB_TOKEN}"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log_info() { echo -e "${BLUE}[INFO]${NC} $1"; }
log_success() { echo -e "${GREEN}[SUCCESS]${NC} $1"; }
log_error() { echo -e "${RED}[ERROR]${NC} $1"; }

# ============================================================================
# PHASE 9 EXECUTION
# ============================================================================

validate_pr() {
    log_info "Validating PR #${PR_NUMBER}..."
    
    # Check if GitHub token is available
    if [[ -z "$GITHUB_TOKEN" ]]; then
        log_info "No GITHUB_TOKEN provided - using local git merge"
        return 0
    fi
    
    # Get PR details from GitHub API
    local pr_response=$(curl -s -H "Authorization: token $GITHUB_TOKEN" \
        "https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/pulls/${PR_NUMBER}")
    
    local pr_state=$(echo "$pr_response" | grep -o '"state":"[^"]*"' | cut -d'"' -f4)
    local pr_mergeable=$(echo "$pr_response" | grep -o '"mergeable":[^,]*' | cut -d':' -f2)
    
    log_info "PR State: $pr_state"
    log_info "Mergeable: $pr_mergeable"
    
    if [[ "$pr_state" != "open" ]]; then
        log_error "PR #${PR_NUMBER} is not open (state: $pr_state)"
        return 1
    fi
    
    if [[ "$pr_mergeable" != "true" ]]; then
        log_error "PR #${PR_NUMBER} has merge conflicts"
        return 1
    fi
    
    log_success "PR #${PR_NUMBER} validation passed"
    return 0
}

merge_pr() {
    log_info "Merging PR #${PR_NUMBER} to main..."
    
    if [[ -z "$GITHUB_TOKEN" ]]; then
        # Use local git merge
        git fetch origin
        git checkout main
        git merge --no-ff origin/feature/checkout -m "Merge PR #${PR_NUMBER}: Add local demo checkout and gated Copilot SDLC workflow"
        git push origin main
        log_success "PR merged using local git"
    else
        # Use GitHub API merge
        local merge_response=$(curl -s -X PUT \
            -H "Authorization: token $GITHUB_TOKEN" \
            -H "Accept: application/vnd.github.v3+json" \
            "https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/pulls/${PR_NUMBER}/merge" \
            -d '{
                "commit_title": "Add local demo checkout and gated Copilot SDLC workflow",
                "commit_message": "Phase 8 Output: Add local demo checkout and gated Copilot SDLC workflow\n\nThis PR adds:\n- Demo checkout flow\n- Copilot SDLC automation assets\n- Phase 1-8 implementation\n\nMerged via Phase 9 orchestration",
                "merge_method": "merge"
            }')
        
        local merged=$(echo "$merge_response" | grep -o '"merged":true')
        if [[ -n "$merged" ]]; then
            log_success "PR #${PR_NUMBER} merged successfully"
            
            # Delete feature branch
            delete_branch "feature/checkout"
            return 0
        else
            log_error "Failed to merge PR #${PR_NUMBER}"
            echo "$merge_response" >&2
            return 1
        fi
    fi
}

delete_branch() {
    local branch_name="$1"
    log_info "Deleting branch: $branch_name"
    
    if [[ -z "$GITHUB_TOKEN" ]]; then
        git push origin --delete "$branch_name" || true
    else
        curl -s -X DELETE \
            -H "Authorization: token $GITHUB_TOKEN" \
            "https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/git/refs/heads/${branch_name}" >/dev/null 2>&1 || true
    fi
    
    log_success "Branch deleted"
}

verify_merge() {
    log_info "Verifying merge..."
    
    # Check if main branch has the feature branch commits
    git fetch origin
    git checkout main
    
    local main_hash=$(git rev-parse origin/main)
    local feature_hash=$(git rev-parse origin/feature/checkout)
    
    # Check if feature commits are in main (they will be in the merge commit)
    if git log origin/main --oneline | grep -q "Add local demo checkout"; then
        log_success "Merge verification passed"
        return 0
    else
        log_error "Merge verification failed"
        return 1
    fi
}

# ============================================================================
# EXECUTION
# ============================================================================

main() {
    echo ""
    echo "╔════════════════════════════════════════════════════════════╗"
    echo "║                   PHASE 9: PR MERGE                        ║"
    echo "╚════════════════════════════════════════════════════════════╝"
    echo ""
    
    if ! validate_pr; then
        log_error "PR validation failed"
        exit 1
    fi
    
    if ! merge_pr; then
        log_error "PR merge failed"
        exit 1
    fi
    
    if ! verify_merge; then
        log_error "Merge verification failed"
        exit 1
    fi
    
    echo ""
    echo "╔════════════════════════════════════════════════════════════╗"
    echo "║              PHASE 9 COMPLETED SUCCESSFULLY                ║"
    echo "║              PR #${PR_NUMBER} merged to main                              ║"
    echo "╚════════════════════════════════════════════════════════════╝"
    echo ""
}

main
