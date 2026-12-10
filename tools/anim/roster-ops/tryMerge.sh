#!/bin/bash
# tryMerge.sh <pr> <branch>: merge only when all checks pass, 0 behind main, no deletions
cd /workspace/community-t7/wh-data; git fetch -q origin main "$2"
B=$(git rev-list --count origin/$2..origin/main); D=$(git diff --name-only --diff-filter=D origin/main...origin/$2 | wc -l)
NP=$(gh pr checks $1 -R mhvnsnt/western-heart 2>&1 | awk -F'\t' '$2!="pass"' | wc -l)
echo "PR $1 behind=$B D=$D nonpass=$NP"
gh pr checks $1 -R mhvnsnt/western-heart 2>&1 | awk -F'\t' '$2!="pass"{print "  ",$1,$2}'
if [ "$B" = 0 ] && [ "$D" = 0 ] && [ "$NP" = 0 ]; then gh pr merge $1 -R mhvnsnt/western-heart --merge && gh pr view $1 -R mhvnsnt/western-heart --json state,mergeCommit -q '.state+" "+.mergeCommit.oid'; fi
