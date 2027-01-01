#!/bin/bash
# run-fighter-parity.sh <fighter> <t7 dir under game/assets/anim/t7> <outDir> <nShards>: run-parity.sh generalized to a
# fighter id. Tests come from game/assets/anim/t7/<dir>/moves.pack.json (the wired pack). With no pack the fighter is not
# wired yet: writes NOT-WIRED and exits 0. Reads only; never writes into game/.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
F=$1; DIR=$2; OUT=$3; N=${4:-4}; mkdir -p "$OUT"
OUT=$(cd "$OUT" && pwd)
PACK="$HERE/../../game/assets/anim/t7/$DIR/moves.pack.json"
# a code shared by several fighters gives each its own pack (t7_fighter_wire.py: moves.<fighter>.pack.json)
[ -f "$HERE/../../game/assets/anim/t7/$DIR/moves.$F.pack.json" ] && PACK="$HERE/../../game/assets/anim/t7/$DIR/moves.$F.pack.json"
if [ ! -f "$PACK" ]; then echo "$F: no game/assets/anim/t7/$DIR/moves.pack.json (not wired yet)" | tee "$OUT/NOT-WIRED"; exit 0; fi
python3 "$HERE/parity_tests.py" "$PACK" > "$OUT/parity-tests.json"
export PARITY_FIGHTER="$F" PARITY_TESTS="$OUT/parity-tests.json"
cd "$HERE"
for s in $(seq 0 $((N-1))); do
  ( for try in $(seq 1 5); do timeout 1800 node fighter-parity.mjs "$OUT" $s $N >> "$OUT/log-$s.txt" 2>&1 && break; echo "retry $try" >> "$OUT/log-$s.txt"; done; echo SHARDEXIT >> "$OUT/log-$s.txt" ) &
done
wait; echo ALLDONE > "$OUT/ALLDONE"
