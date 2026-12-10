#!/bin/bash
# updBranch.sh <branch>: merge current main into the branch (merge commit), gitleaks, D check, push
set -e; cd /workspace/community-t7/wh-data; git fetch -q origin main; git checkout -q $1
git -c user.name=mhvnsnt -c user.email=197314870+mhvnsnt@users.noreply.github.com merge -q --no-edit -m "Merge main into $1" origin/main
echo "behind=$(git rev-list --count HEAD..origin/main) D=$(git diff --name-only --diff-filter=D origin/main...HEAD | wc -l)"
gitleaks git --log-opts="origin/main..HEAD" . 2>&1 | tail -1
git push -q origin $1 2>&1 | grep -v '^remote:' || true
