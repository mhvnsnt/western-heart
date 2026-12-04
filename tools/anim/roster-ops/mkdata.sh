#!/bin/bash
# mkdata.sh <n> <codes...>: branch from origin/main in wh-data, copy box-local batch output, commit (no push)
set -euo pipefail
N=$1; shift; cd /workspace/community-t7/wh-data
git fetch -q origin main
B=feat/t7-roster-data-$N-20261204
DIRS=(); for c in "$@"; do d=$(python3 -c "import json,sys;e=json.load(open('/workspace/community-t7/wh-roster/tools/anim/t7_codes.json'))['codes'][sys.argv[1]];print(e.get('dir',sys.argv[1]))" $c); DIRS+=("$d"); done
for d in "${DIRS[@]}"; do if git cat-file -e origin/main:game/assets/anim/t7/$d 2>/dev/null; then echo "EXISTS on main: $d" >&2; exit 3; fi; done
git checkout -q -b $B origin/main
git sparse-checkout add $(for d in "${DIRS[@]}"; do echo /game/assets/anim/t7/$d; done)
for d in "${DIRS[@]}"; do mkdir -p game/assets/anim/t7/$d && cp -r /workspace/community-t7/roster-out/$d/. game/assets/anim/t7/$d/; done
git add $(for d in "${DIRS[@]}"; do echo game/assets/anim/t7/$d; done)
git -c user.name=mhvnsnt -c user.email=197314870+mhvnsnt@users.noreply.github.com commit -q -m "T7 roster data $N: $* (native TKMovesets2 batch, King layout, not wired)"
git diff --name-only --diff-filter=D origin/main...HEAD | wc -l
git diff --stat origin/main...HEAD | tail -1
