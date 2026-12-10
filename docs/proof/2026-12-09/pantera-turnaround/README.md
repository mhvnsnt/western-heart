# Pantera = King T7: turnaround attacks (STEP5), 2026-12-09

Branch feat/t7-turnaround-20261209. Live keys in the game build (Pantera vs a passive Demonio), with the branch's
game files served over the live site (override harness). The handoff doc is
docs/handoffs/PANTERA-TURNAROUND-2026-12-09.md.

## Where the moves come from
tools/anim/t7_bt_inventory.mjs evaluates every back-turned row of King's neutral stance Kg_sKAM00_ in the decoded
motbin graph (graph.json) with the game's own interpreter (game/js/t7graph.js makeEvalCond, relHeading16 = 0x8000,
req 72 back-turned / req 81 heading), first true row in list order wins per input, exactly as T7 resolves it. The
result is game/assets/anim/t7/king/bt.inventory.json (28 rows). tools/anim/t7_bt_fill.py takes each move's T7 clip,
damage and opponent reaction list (motbin hit conditions -> reactions; the unconditional entry is the reaction on a
standing defender, conditional entries are kept with their raw requirements) and writes them to moves.pack.json and
pantera.json. No hand-made moves, no T3 King.

## Strikes: 15 of 15 PASS (tools/promo-capture/pantera-parity.mjs, PARITY_TRACE=1)
Each input is pressed back-turned with real keys. "WH hit" is the damage receiveHit dealt (trace); the defender's
state right after the hit is recorded. results.json has every field.

| input | T7 motbin move | T7 clip | T7 damage | WH hit | T7 reaction (default / counter hit) | WH reaction | pose worst / mean (m) | result |
|---|---|---|---|---|---|---|---|---|
| BT.1 | Co_R_lp00R | common_69 | 15 | 15 | sDm_KAO30M / sDm_KAO30M | hitstun | 0.17 / 0.08 | PASS |
| BT.2 | Co_R_lp00R | common_69 | 15 | 15 | sDm_KAO30M / sDm_KAO30M | hitstun | 0.17 / 0.08 | PASS |
| BT.1+2 | Kg_Tnrpsp | rotsm_476 | 50 | 50 | dw_rarixk / dw_rarixk | knockdown | 0.18 / 0.08 | PASS |
| BT.1+4 | Kg_BMSP00 | rotsm_351 | 30 | 30 | sDm_Msp00_ / sDm_Msp00_ | hitstun | 0.25 / 0.11 | PASS |
| BT.3 | Kg_kinlk00 | rotsm_496 | 18 | 18 | sDm_Kin00_ / sDm_Kin01C | hitstun | 0.16 / 0.08 | PASS |
| BT.4 | Co_R_rk00R | common_42 | 18 | 18 | sDw_KAO00_ / sDw_KAO00_ | knockdown | 0.60 (blend-in frame) / 0.09 | PASS |
| BT.d+1 | Co_R_clp00R | common_36 | 10 | 10 | sDm_HAR00M / sDm_HAR00M | hitstun | 0.22 / 0.08 | PASS |
| BT.d+2 | Co_R_clp00R | common_36 | 10 | 10 | sDm_HAR00M / sDm_HAR00M | hitstun | 0.23 / 0.08 | PASS |
| BT.d+1+2 | Co_R_clp00R | common_36 | 10 | 10 | sDm_HAR00M / sDm_HAR00M | hitstun | 0.22 / 0.08 | PASS |
| BT.d+3 | Co_R_crk00R | common_44 | 12 | 12 | sDm_ASI00L / sDm_ASI00L | hitstun | 0.22 / 0.10 | PASS |
| BT.d+3+4 | Co_R_clk00L | common_43 | 12 | 12 | sDm_ASI00R / sDm_ASI00R | hitstun | 0.21 / 0.09 | PASS |
| BT.d+4 | Kg_R_loDrop | rotsm_381 | 20 | 20 | sDm_Fjn40C / sDw_utuharai_r | hitstun (knockdown on counter hit) | 0.35 / 0.10 | PASS |
| BT.u+1 | Co_jpRlp00 | rotsm_256 | 12 | 12 | sDm_Sty00_ / sDm_Sty00_ | hitstun | 0.18 / 0.09 | PASS |
| BT.u/b+1 | Co_jpRlp00B | rotsm_256 | 12 | 12 | sDm_KAO30M / sDm_KAO30M | hitstun | 0.18 / 0.09 | PASS |
| BT.u/f+1 | Co_jpRlp00F | rotsm_256 | 12 | 12 | sDm_Sty00_ / sDm_Sty00_ | hitstun | 0.18 / 0.09 | PASS |

BT.3+4 (Kg_fstep, 0 damage, the Jaguar Step entry) is already slotted and is covered by the STEP4 JGS throw cases.

Reaction mapping (T7 reaction move naming, recorded as reaction_class_t7 on each row): sDm_ / cDm_ = hitstun;
sDw_ / cDw_ / dw_ = knockdown (row knock >= 6); aDw_ = launch; a counter-hit sDw_ on a hitstun move = knockdown on
counter hit (row knockdown: true). WH plays the defender's own reaction animation classes (hitstun / knockdown), not
the named T7 reaction clips; that is the same for every Pantera strike and is listed as open.

**Floor break.** On BT.1+2 and BT.4 the HP bar drops 12 more than the hit (62 and 30). An HP trace
(floor-break-hp-trace.json.txt) shows that the extra 12 is stagebreaks.js _breakFloor -> _bonusDamage: the arena's
breakable floor gives way under the first knockdown slam in its centre zone. It is a stage event, not move damage.

**Pose check (strikes).** strikes/pantera-bt-*-t7-vs-wh.mp4: left = King T7 FK of the clip frame WH is playing (solid
orange) with WH's joints dashed on top, right = the live side camera at the same virtual frame.
strikes/pantera-bt-strikes-t7-vs-wh.mp4 joins all 15. Per frame, WH is scaled to the T7 body height and fitted
by yaw and translation only, so the number is the pose difference. Strikes have no full-body IK: WH plays T7's
rotations on its own bone lengths, so 0.15–0.25 m worst joint (mean 0.08–0.11 m) is the proportion difference. The
first frame or two of a move is the stance-to-clip crossfade (BT.4 0.60 m at T7 frame 4, then 0.24, 0.18, 0.13).
metrics/bt-*.metrics.json has every frame. strikes-sheet.jpg is one frame per move.

## Throws: 4 of 4 PASS (tools/promo-capture/pantera-chain-throws.mjs)
| case | T7 attempt | T7 pair motion | damage | result |
|---|---|---|---|---|
| back-turned 1+3 | ThrmvBB2_L0 | Kg_FLnage00_n | 35 | PASS |
| back-turned 2+4 | ThrmvBB2_R0 | Kg_FRnage00_n | 35 | PASS |
| facing 1+3 (control) | ThrmvLB2_00 | Kg_FLnage00_n | 35 | PASS |
| facing 2+4 (control) | ThrmvRB2_00 | Kg_FRnage00_n | 35 | PASS |

The back-turned attempts are the self_backturned entries of throws/pairs.json. King's back-turned 1+3 / 2+4 is its
own T7 attempt motion and lands the same front throw, as in T7.

**Full-body IK: worst joint 0.0001 m on both back-turned throws** (gate 0.03 m), every joint of both fighters on
every pair frame (metrics/bt-1+3.fbik.json, metrics/bt-2+4.fbik.json). Overlays and synced T7-vs-WH MP4s:
throws/overlay-bt-1+3.png, throws/overlay-bt-2+4.png, throws/pantera-bt-1+3-fbik-t7-vs-wh.mp4,
throws/pantera-bt-2+4-fbik-t7-vs-wh.mp4. Hand contact gap 0.29–0.36 m (contact IK is measure-only, as before).

## Open, flagged, not changed
- Conditional reactions: Kg_kinlk00 (BT.3) and Co_jpRlp00 have a first hit-condition entry under requirement 614
  (aDw_vertical / dwup_hei_xe). 614 is not decoded yet, so WH uses the unconditional entry. It is kept on the row.
- T7 reaction clips are not played on the defender (system-wide for Pantera strikes).
- BT.d+4's knockdown on counter hit is wired through receiveHit's (counter && knockdown) rule; the harness has no
  counter-hit case.

No model, bone, arena, lighting or color changes, and no T3 King on Pantera.
