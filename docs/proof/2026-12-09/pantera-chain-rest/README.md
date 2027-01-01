# Pantera = King T7: the remaining chain throws (STEP4), 2026-12-09

Branch feat/t7-chain-rest-20261209. Live keys in the game build (Pantera vs a passive Demonio). The handoff doc is
docs/handoffs/PANTERA-CHAIN-REST-2026-12-09.md.

## Harness (tools/promo-capture/pantera-chain-throws.mjs): 18 cases, 17 PASS, 1 flagged
results.json has every case: the case, the chain path, the per-hit damage and the verdict.

| case | path (T7 motions) | damage | result |
|---|---|---|---|
| rssb-starter d/f+2+4 | Kgnewco_1_n | 25 | PASS |
| RSSB > Power Bomb > Giant Swing | Kgnewco_1 > 2 > k3 > k4 > k5 | 87 (25,15,22,25) | PASS |
| RSSB > Power Bomb > Muscle Buster | Kgnewco_1 > 2 > k3 > 6 | 92 (25,15,22,30) | PASS |
| RSSB > Manhattan > Victory Bomb > Giant Swing | Kgnewco_1 > 2 > k2B > k3B > k4B > k5B | 98 (25,15,15,18,25) | PASS |
| RSSB > Power Bomb, break 1 | Kgnewco_1 > 2 > k3 (escaped) | 40 | PASS |
| RSSB wrong input | Kgnewco_1_n | 25 | PASS |
| crouch RSSB starter > Stretch Bomb | KgnewcoL_1Bn > Kgnewco_2_n | 40 (25,15) | PASS |
| Pile Driver n,d,d/f,f+1 | Kg_tiger_n | 30 | PASS |
| Pile Driver > Boston Crab | Kg_tiger_n > boston_n | 45 (30,15) | PASS |
| Pile Driver > Face Buster | Kg_tiger_n > tigerEX_n > tiger2_n | 35 | **FLAGGED** (see below) |
| JGS 3+4,1+4 | Kg_TTT1a_n | 20 | PASS |
| JGS 3+4,2+3 | Kg_TTT1b_n | 20 | PASS |
| JGS 3+4,1+4 > TTT2 | Kg_TTT1a_n > Kg_TTT2_n | 32 (20,12) | PASS |
| crouch d+1+3 Knuckle Bomb | Kg_Knuckle_n | 15 | PASS |
| d+1+3 vs a standing opponent | (whiffs, as in T7) | 0 | PASS |
| air d+1+3 Double Heel Hold | Kg_AirWaki_n | 15 | PASS |
| air Double Heel Hold > Flapjack | Kg_AirWaki_n > Kg_AirFlap_n | 30 (15,15) | PASS |
| air d+2+4 > Giant Swing | Kg_AirWaki_n > Kg_AirGsw_n | 40 (15,12,13) | PASS |

**Pile Driver > Face Buster damage, open question, not changed.** The path is the T7 one, but the game deals 35.
The chain inventory (docs/handoffs/PANTERA-CHAIN-THROWS-2026-12-04.md) says 70, and geppopotamus lists 65. In the
exported data tigerEX_n is a 10-frame clip whose 35-damage event sits at frame 144, so it never fires; only tiger2_n's
35 lands. Which total is right needs a check in T7 itself. No number was guessed or edited.

## Full-body pose (FBIK, game/js/t7-fbik.js): 12 cases, worst joint 0.0001 m (gate 0.03 m)
Every joint of both fighters (17 each), on every pair frame, against the per-rig T7 reference. summary.json holds
the table, and metrics/<case>.fbik.json has per-joint median, p95 and max for each fighter.

| case | pair frames | worst joint max |
|---|---|---|
| RSSB > PB > Giant Swing | 367 | 0.0001 m |
| RSSB > PB > Muscle Buster | 332 | 0.0001 m |
| RSSB > Manhattan > Victory > Giant Swing | 447 | 0.0001 m |
| crouch RSSB > Stretch Bomb | 181 | 0.0001 m |
| Pile Driver > Boston Crab | 184 | 0.0001 m |
| Pile Driver > Face Buster | 112 | 0.0001 m |
| JGS 3+4,1+4 | 90 | 0.0001 m |
| JGS 3+4,2+3 | 90 | 0.0001 m |
| JGS 3+4,1+4 > TTT2 | 171 | 0.0001 m |
| crouch Knuckle Bomb | 40 | 0.0001 m |
| air Double Heel Hold > Flapjack | 97 | 0.0001 m |
| air d+2+4 > Giant Swing | 134 | 0.0001 m |

## Files
- **results.json**: the harness results above.
- **stills/** and **stills-sheet.jpg**: HUD-off stills, one per chain link, from the harness runs.
- **overlay-<case>.png**: side and front views of sampled frames. Solid lines are the T7 reference at each rig's
  proportions (orange = thrower, blue = receiver), dashed lines are the live WH joints, and thin grey is the raw T7
  scene.
- **pantera-<case>-fbik-t7-vs-wh.mp4**: 1280x432 at 30 fps, frame-synced. The left half is the skeleton plot, the
  right half the live game render (HUD off). Every MP4 was checked with ffprobe and a full decode.
- **metrics/**, **summary.json**, **SHA256SUMS**.

## Notes and caveats
- **Release frame.** The row where the receiver has already gone to knockdown still carries the thrower's last solve
  record. It is not a pair frame, so fbik_compare.py no longer scores it. That row was what gave a single-frame
  1.88 m (air Giant Swing) and 0.25 m (Muscle Buster). On that frame the shared throw-end separation moves the roots
  (summary.json release_root_jump: up to 0.5 m on JGS > TTT2 and 0.71 m on the Boston Crab receiver). This is the
  existing throw-end code, not this branch; it is a candidate fix-up for a later PR.
- **Hand contact** (Pile Driver): the thrower's hands are 0.24-0.43 m from the receiver's grab points (median). The
  contact IK stays measure-only, as in #1902.
- **Against the raw T7 scene,** the receiver is off by rig proportions (Demonio is smaller), as documented in #1902.
- **Not done: Ultimate Tackle.** Its links are not in graph.reactions.json chains. The exporter needs a
  button-cancel (req 96) chain walk.
- **Available but not slotted** (outside this step): f+1+3, f+2+4 and f,n,b,d/b,d,f+2 have T7 entries in pairs.json.
