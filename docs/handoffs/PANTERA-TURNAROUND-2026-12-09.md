# Pantera turnaround attacks (King T7 back-turned moves and throws), 2026-12-09

Owner order step 4 of 5 (strikes, grapples, chain throws, **turnaround**, then intros / wins / grab holds + card photo).
Branch feat/t7-turnaround-20261209. Proof: docs/proof/2026-12-09/pantera-turnaround/README.md.

## What changed
- tools/anim/t7_bt_inventory.mjs (new): every back-turned row of Kg_sKAM00_ evaluated with game/js/t7graph.js
  (relHeading16 0x8000), list order, first true row wins -> game/assets/anim/t7/king/bt.inventory.json.
- tools/anim/t7_bt_fill.py (new): per move, the T7 clip, damage and reaction list (hit conditions walked in order;
  the unconditional entry is the standing reaction, conditional ones kept) -> moves.pack.json + pantera.json
  (rows/slots/hit_words for the 8 BT strikes that were missing: BT.d+1, BT.d+2, BT.d+1+2, BT.d+3, BT.d+3+4,
  BT.u+1, BT.u/b+1, BT.u/f+1; reaction_t7 + reaction_class_t7 on every BT row). Throws (16384) and 0-damage jump
  intermediates are skipped; BT.2 keeps slot BT.1 (same Co_R_lp00R).
- Reaction classes from T7 naming: BT.1+2 (dw_rarixk) and BT.4 (sDw_KAO00_) now knock down (knock 6); BT.d+4
  knocks down on counter hit (sDw_utuharai_r); every other BT strike is a hitstun hit.
- game/js/fighter.js: `_selfBT()` (back-turned at the press, also during the attack it started) feeds the T7 throw
  entry / requirement / startThrowLock selfBackturned, so BT 1+3 / 2+4 use ThrmvBB2_L0 / R0. BT chords with the
  stick held try BT.<dir>+chord, then BT.d+chord, then BT.chord (BT.d+1+2 no longer fires BT.1+2). A T7 fighter
  crouching back-turned keeps _bt (motbin d row under req 72 -> Kg_st2cr00B). BT rows outrank FC chords while
  back-turned.
- Harness: pantera-parity.mjs trace records the defender's state after the hit; pantera-chain-throws.mjs and
  pantera-chain-pose-probe.mjs take selfBT and check the T7 attempt; new pantera-bt-strike-probe.mjs +
  throw-pose/make_strike_video.py (King T7 FK vs WH side-by-side MP4 per strike).
- test/t7-turnaround.test.mjs (4 tests).

## Results
15/15 BT strikes (clip, T7 damage, reaction), 4/4 throws (2 back-turned + 2 facing controls), FBIK worst joint
0.0001 m on both back-turned throws. Strike pose (no FBIK on strikes): 0.15–0.25 m worst joint from rig proportions.

## Open
- Requirement 614 (conditional first hit-condition entry on Kg_kinlk00 / Co_jpRlp00: aDw_vertical / dwup_hei_xe) is
  not decoded; WH uses the unconditional reaction.
- T7 reaction clips are not played on the defender (system-wide for Pantera strikes).
- Stage floor break adds 12 on the first knockdown slam in the arena centre (stagebreaks.js); not move damage.
- Still open from STEP4: Pile Driver > Face Buster 35 vs 70 / 65; Ultimate Tackle; f+1+3, f+2+4, f,n,b,d/b,d,f+2
  not slotted; release separation; hand contact gap.

## Next in the owner order: intros, win poses, grab holds, card photo
Source found in the same King motbin: moves 2780–2784 kg_s00..kg_s04 (intros, rotsm_1131–1135) and 2785/2786
kg_w00 / kg_w01 (win poses, rotsm_1136 / 1137), all already in the private bake cache. T7 King's select-screen
portrait is not in the extracted UI textures (teardown/tekken7-steam pakchunk0 UI_common has frames only).
