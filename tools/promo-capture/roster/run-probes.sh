#!/bin/bash
# run-probes.sh <fighter> <dir> <pack> "<input1>;<input2>;...": strike pose probes (override = wire branch), then MP4
F=$1; D=$2; P=$3; IFS=';' read -ra INS <<< "$4"; R=/workspace/community-t7/wh-roster; O=/workspace/community-t7/wire/probes/$F; mkdir -p $O
export WH_OVERRIDE_ROOT=$R WH_OVERRIDE_FILES=game/js/fighter.js,game/js/t3anims.js,game/assets/anim/t7/$D/$P,game/assets/movesets/$F.json
cd $R/tools/promo-capture; L=()
for i in "${INS[@]}"; do n=$(echo "$i" | tr '/+,' 'p_-'); timeout 900 node roster/fighter-strike-probe.mjs $O/$n.json $F "$i" >> $O/log.txt 2>&1 && L+=($O/$n.json); done
python3 $(dirname $0)/make_strike_video.py $F $R/game/assets/anim/t7/$D $P /workspace/community-t7/wire/video/$F-t7-vs-wh.mp4 "${L[@]}"
