# T7 roster ops (box scripts, kept in the repo per owner rule "hold nothing on the box")
- `mkdata.sh <n> <codes...>`: branches from main and copies the box-local roster batch output (`tools/anim/t7_roster_batch.sh`) for those codes into `game/assets/anim/t7/<dir>/`, then commits. New folders only; it refuses a dir that already exists on main.
- `mkbody.py <n> <codes...>`: writes the PR body for data PR n from `ROSTER-BATCH.jsonl` (per-code moves, clips, throw counts and failures from the batch run).
- `updBranch.sh <branch>`: merges main into a PR branch with a merge commit (never a rebase), runs gitleaks and the D check, then pushes.
- `tryMerge.sh <pr> <branch>`: merges only when every check passes, the branch is 0 behind main and `--diff-filter=D` is empty (merge commit).
- `ROSTER-BATCH.jsonl`: the batch summary for all 35 codes (0 bake failures).
Paths inside the scripts point to the box work clones (`/workspace/community-t7/wh-data`, `wh-roster`, `roster-out`); change them for another clone.

# Wiring pilots (tools/promo-capture/roster/)
- `run-pilot-parity.sh <fighter> <dir> <pack> <shards>`: fighter-parity.mjs on the live build with the wiring files overridden from a checkout.
- `fighter-strike-probe.mjs` + `make_strike_video.py` (driven by `run-probes.sh`): per-frame HUD-off side camera plus p1 bones, paired with the T7 FK of the same pack clip at the same clip time, rendered as a synced T7-vs-WH MP4 and a contact sheet.
- Throws: the generic throw wiring calls the pose solver that the Pantera throw path exports (#1881, being upgraded to full-body IK pose matching). It doesn't copy that solver.
