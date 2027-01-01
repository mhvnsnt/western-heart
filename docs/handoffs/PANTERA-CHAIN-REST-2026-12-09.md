# Pantera = King T7: remaining chain throws (STEP4), 2026-12-09

Branch feat/t7-chain-rest-20261209. Proof: docs/proof/2026-12-09/pantera-chain-rest/ (README, results.json, stills,
FBIK overlays, T7-vs-WH MP4s, metrics, summary.json, SHA256SUMS). Read with WH-STATE-2026-12-04.md.

## What is wired (all from the decoded T7 data; no hand-made moves, no T3 King)
- **Reverse Special Stretch Bomb d/f+2+4** (`--hop Kg_hadoh02D`) and its tree: Power Bomb > Giant Swing (87) /
  Muscle Buster (92), Manhattan Drop > Victory Bomb > Giant Swing (98), the crouching starters (KgnewcoL/R_1Bn).
- **Jaguar Step throws 3+4,1+4 / 3+4,2+3** (`--via Kg_fstep`) with the TTT1a/TTT1b trees. The 3+4,1+4 slot moved off
  the old T3-style Cobra Clutch row onto the T7 entry.
- **Pile Driver n,d,d/f,f+1** (Kg_tiger_n) with Boston Crab and Face Buster. The slot moved off T3 row r282.
- **Crouch throws** (T7 situation front_crouch): d+1+3 Knuckle Bomb and the RSSB crouch starters. d+1+3 whiffs
  against a standing opponent, as in T7.
- **Air throws** (situation air_front_faceup, T7 requirement 27 alone): d+1+3 / d+2+4 Double Heel Hold
  (Kg_AirWaki_n) with Flapjack and Giant Swing links. The wall air throw Kg_AirWallF (req 2618) is excluded.
- Slots re-pointed: 1+3; 2+4; 3+4,1+4; 3+4,2+3; d+1+3; d+2+4; f,n,b,d/b,d,f+1; n,d/f,n,d/f+1+3; n,d/f,n,d/f+2+4;
  n,d,d/f,f+1.

## Code and tools
- tools/anim/t7_throw_pairs_export.py: a button-ending pack input joins with ',' (3+4,1+4); BT.* inputs are skipped;
  SITS gained front_crouch and air_front_faceup.
- tools/anim/t7_throw_pairs_merge.py (new, --update): merges an export into the shipped pairs.json and keeps an
  on-disk clip whose parsed JSON is equal.
- tools/moveset-merge/t7_throw_slot_fix.py: falls back to the front_crouch or air situation.
- game/js/fighter.js: canBeHitBy grabs airborne receivers into the T7 air situation and uses t7_throw.situations for
  posture. startThrowLock picks air_front_faceup, or front_crouch for a croucher. `_t7AirThrowable` reads the row's
  t7_throw.situations (runtime moves carry tekkenInput, not input; the first version resolved '' and every air throw
  whiffed). game.js grabs when `defender.onGround || defender._t7AirThrowable(move)`.
- Harness and pose probe: oppCrouch, oppAir and startGap case options. startGap is needed for the JGS starters:
  without a gap the second chord lands inside input.js's chord window and merges with 3+4.
- fbik_compare.py skips the pair-release row and non-throw rotsm clips.
- Tests: test/t7-chain-rest.test.mjs (6/6); T7 throw tests 27/27.

## Results
- Harness 17/18 PASS (table in the proof README).
- FBIK: 12 cases, every joint of both fighters within 0.0001 m of the per-rig reference on every pair frame
  (gate 0.03 m).

## Open questions and not done
- **Pile Driver > Face Buster damage: 35 in game, 70 in the chain inventory, 65 on geppopotamus. Not resolved.**
  The path is the T7 one (Kg_tiger_n > tigerEX_n > tiger2_n). In the exported data tigerEX_n is a 10-frame clip
  whose 35-damage event sits at frame 144, so it never fires; only tiger2_n's 35 lands. This needs a check in T7
  itself (training-mode damage of the full Face Buster) before anyone changes the data. Nothing was guessed.
- **Ultimate Tackle (crouch d/b or d+1+2): not done.** Its links (Ul_tacF_n > Ul_tacUdeh / Ul_tacArml, Ul_tacHiza
  > Ul_tacArmf) are not in graph.reactions.json chains. The exporter needs a button-cancel (req 96) chain walk.
- **Release separation.** At throw end the shared separation moves roots by up to 0.5 m (JGS > TTT2) and 0.71 m (the
  Boston Crab receiver) in one frame (summary.json release_root_jump). This is existing throw-end code and a
  candidate for the floor and contact fix-up PR.
- **Hand contact** on Pile Driver: the hands are 0.24-0.43 m (median) from the grab points; contact IK is
  measure-only.
- **Available but not slotted:** f+1+3, f+2+4 and f,n,b,d/b,d,f+2 have T7 entries in pairs.json.

## Reproduce
- Export: see the command in docs/proof/2026-12-04/pantera-step4-notes/NOTES.md, with chain roots
  Kg_com01_n,Kg_Wgyak_n,Kgnewco_1_n,KgnewcoL_1Bn,KgnewcoR_1Bn,Kg_tiger_n,Kg_AirWaki_n,Kg_TTT1a_n,Kg_TTT1b_n and
  `--hop Kg_hadoh02B --hop Kg_hadoh02D --via 'Kg_fstep=*+1+4' --via 'Kg_fstep=*+2+3'`; then
  t7_throw_pairs_merge.py --update and t7_throw_slot_fix.py --throws.
- Harness: `CHAIN_CASES=<json> node tools/promo-capture/pantera-chain-throws.mjs <out>` (cases are in results.json).
- Pose: pantera-chain-pose-probe.mjs (CHAIN_CASE, POSE_SHOTS=1), then fbik_compare.py metrics, overlay and video.
