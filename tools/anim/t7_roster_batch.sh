#!/usr/bin/env bash
# t7_roster_batch.sh: one command, every Tekken 7 source character -> game/assets/anim/t7/<code>/ in king/'s layout.
# Per code (all steps pull-in-first, nothing typed per character):
#   1. t7_graph_import.py --coverage --reactions   graph.json, graph.coverage.json, graph.reactions.json
#   2. t7_graph_props.py                           graph.props.json
#   3. t7_tkm_bake.py (TKMovesets2 native)         bake cache: every reachable clip + throw/receiver/escape clips
#   4. t7_graph_pack.py                            graph-clips/ shards + index (root channels from the native bake)
#   5. skeleton.json + stance.json                 mannequin rest + the graph's stance clip
#   6. t7_graph_commands.mjs                       graph.commands.json
#   7. t7_throw_pairs_export.py                    throws/ (pair table + clips)
#   8. t7_chain_throw_inventory.py                 throws/chains.json
# Writes a per-code summary line to <out>/ROSTER-BATCH.jsonl. Nothing is wired into any fighter's moveset.
#
# usage: tools/anim/t7_roster_batch.sh --mothead <GRE>/teardown/tekken7-steam/tkdata/mothead --out <dir> \
#          --tkm <native build dir> [--codes kin,jin,...|all] [--cache-root <dir>] [--jobs 4] [--fighter-of code=id,...]
#   --mothead  needs json/<code>mot.json, bin/<code>mot.bin, mask/<code>rotsm.arc, mask/common.arc (private GRE repo;
#              raw game files never go into Western Heart)
#   --tkm      output dir of tools/anim/tkmovesets2/native/build.sh (tkm_bake + TKMovesets checkout with mannequin.bin)
#   --out      e.g. game/assets/anim/t7 (one sub-dir per T7 code) or a scratch dir for checks
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
PY="${PYTHON:-python3}"; MOTHEAD=""; OUT=""; TKM=""; CODES="all"; CACHE_ROOT=""; JOBS=4; FIGHTERS=""
while [ $# -gt 0 ]; do case "$1" in
  --mothead) MOTHEAD="$2"; shift 2;; --out) OUT="$2"; shift 2;; --tkm) TKM="$2"; shift 2;;
  --codes) CODES="$2"; shift 2;; --cache-root) CACHE_ROOT="$2"; shift 2;; --jobs) JOBS="$2"; shift 2;;
  --fighter-of) FIGHTERS="$2"; shift 2;; *) echo "unknown arg $1" >&2; exit 2;; esac; done
[ -n "$MOTHEAD" ] && [ -n "$OUT" ] && [ -n "$TKM" ] || { sed -n 2,22p "$0"; exit 2; }
BAKE="$TKM/tkm_bake"; MANN="$(find "$TKM/TKMovesets" -name mannequin.bin | head -1)"
[ -x "$BAKE" ] && [ -f "$MANN" ] || { echo "build tkm_bake first: tools/anim/tkmovesets2/native/build.sh $TKM" >&2; exit 2; }
CACHE_ROOT="${CACHE_ROOT:-$OUT/.tkm-cache}"  # pass --cache-root outside the repo when --out is game/assets/anim/t7
if [ "$CODES" = all ]; then CODES="$(ls "$MOTHEAD/bin" | sed -n 's/^\(.*\)mot\.bin$/\1/p' | grep -v '^test$' | tr '\n' ',')"; fi
mkdir -p "$OUT"
fighter_of() { echo "$FIGHTERS" | tr ',' '\n' | sed -n "s/^$1=//p" | head -1; }
for C in $(echo "$CODES" | tr ',' ' '); do
  # real name + output dir from tools/anim/t7_codes.json (the dir is never an existing older folder)
  NAME="$($PY -c "import json,sys;print(json.load(open(sys.argv[1]))['codes'][sys.argv[2]]['name'])" "$HERE/t7_codes.json" "$C" 2>/dev/null)" \
    || { echo "$C: not in tools/anim/t7_codes.json (add its real name first)" >&2; continue; }
  DIR="$($PY -c "import json,sys;e=json.load(open(sys.argv[1]))['codes'][sys.argv[2]];print(e.get('dir',sys.argv[2]))" "$HERE/t7_codes.json" "$C")"
  D="$OUT/$DIR"; K="$CACHE_ROOT/$C"; mkdir -p "$D/graph-clips" "$D/throws" "$K"; T0=$(date +%s)
  F="$(fighter_of "$C")"; F="${F:-t7-$C}"
  CHAR="$NAME (Tekken 7)"; ERR=""
  run() { "$@" >>"$K/batch.log" 2>&1 || { ERR="$ERR $(basename "$2" 2>/dev/null || echo "$1")"; return 1; }; }
  echo "== $C ($CHAR, fighter $F)" | tee -a "$K/batch.log"
  run $PY "$HERE/t7_graph_import.py" --mothead "$MOTHEAD" --code "$C" --out "$D/graph.json" \
      --coverage "$D/graph.coverage.json" --reactions "$D/graph.reactions.json" || { echo "$C: graph import failed" >&2; continue; }
  run $PY "$HERE/t7_graph_props.py" --mothead "$MOTHEAD" --code "$C" --graph "$D/graph.json" --out "$D/graph.props.json" || true
  run $PY "$HERE/t7_tkm_bake.py" --graph "$D/graph.json" --coverage "$D/graph.coverage.json" --reactions "$D/graph.reactions.json" \
      --mothead "$MOTHEAD" --code "$C" --tkm-bake "$BAKE" --mannequin-bin "$MANN" --cache "$K" --character "$CHAR" \
      --fighter "$F" --jobs "$JOBS" || true
  run $PY "$HERE/t7_graph_pack.py" --graph "$D/graph.json" --coverage "$D/graph.coverage.json" --cache "$K" \
      --mothead "$MOTHEAD" --code "$C" --out-dir "$D/graph-clips" --fighter "$F" --jobs "$JOBS" || true
  [ -f "$K/skeleton.json" ] && cp "$K/skeleton.json" "$D/skeleton.json"
  run $PY "$HERE/t7_roster_stance.py" --dir "$D" --cache "$K" || true
  run node "$HERE/t7_graph_commands.mjs" "$D" || true
  run $PY "$HERE/t7_throw_pairs_export.py" --dir "$D" --cache "$K" --mothead "$MOTHEAD" --code "$C" --out "$D/throws" --fighter "$F" || true
  run $PY "$HERE/t7_chain_throw_inventory.py" --dir "$D" --json "$D/throws/chains.json" || true
  $PY "$HERE/t7_roster_summary.py" --dir "$D" --cache "$K" --code "$C" --character "$CHAR" --fighter "$F" \
      --seconds $(( $(date +%s) - T0 )) --errors "${ERR# }" | tee -a "$OUT/ROSTER-BATCH.jsonl"
done
