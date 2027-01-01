#!/bin/bash
# run-pilot-parity.sh <fighter> <dir> <pack> <nShards>: fighter-parity.mjs on the live build with the wire branch overridden
F=$1; D=$2; P=$3; N=${4:-1}; OUT=/workspace/community-t7/wire/parity-$F; mkdir -p "$OUT"
R=/workspace/community-t7/wh-roster
python3 $R/tools/promo-capture/parity_tests.py "$R/game/assets/anim/t7/$D/$P" > "$OUT/parity-tests.json"
export WH_OVERRIDE_ROOT=$R PARITY_FIGHTER=$F PARITY_TESTS=$OUT/parity-tests.json PARITY_OPPONENT=zen
export WH_OVERRIDE_FILES=game/js/fighter.js,game/js/t3anims.js,game/assets/anim/t7/$D/$P,game/assets/movesets/$F.json
cd /workspace/community-t7/wire/pc
for s in $(seq 0 $((N-1))); do
  ( for try in $(seq 1 10); do timeout 1800 node fighter-parity.mjs "$OUT" $s $N >> "$OUT/log-$s.txt" 2>&1 && break; echo "retry $try" >> "$OUT/log-$s.txt"; done; echo SHARDEXIT >> "$OUT/log-$s.txt" ) &
done
wait; echo ALLDONE > "$OUT/ALLDONE"
