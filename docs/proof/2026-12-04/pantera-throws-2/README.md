# Pantera King T7 throws, part 2 (2026-12-04)

Harness: `tools/promo-capture/pantera-throws.mjs` (Pantera vs demonio, passive AI, real key presses, 30 fps virtual
frames, HUD off). Each throw: one land run, one break run per escape button the motbin lists, one wrong-button run.
`*.throws.json` = full verdicts + clip lists; stills are 12 / 30 frames after connect (land) and 14 frames after the
break press (break runs).

## PR A: b+1+2, d/f+2+3, d/b+2+3

| Input | T7 move (attempt -> thrower / receiver) | WH damage | T7 damage | Correct break(s) | Wrong break |
|---|---|---|---|---|---|
| b+1+2 | Thrmv_WD_00 -> Kg_rope_n / Kg_rope_y (rotsm 545, 636/637) | 0 | 0 (no damage prop on the base throw; T7's damage is in the follow-ups rope1..4 = chain-throw step) | 1+2 -> Esc_rope pair, 0 dmg | 1: no escape, throw lands (0) |
| d/f+2+3 | Thrmv_B2_R0 -> Kg_coco_n / Kg_coco_y (534, 634/635) | 40 | 40 | 2 -> nuke30 pair, 0 dmg | 1: lands 40 |
| d/b+2+3 | Thrmv_B2_00 -> Kg_leg4_n / Kg_leg4_y (551, 624/625) | 15 | 15 | 1+2 -> nuke36 pair, 0 dmg | 1: lands 15 |

All verdict fields true (land_pair, land_damage, good_break_escapes, wrong_break_lands).

Contact sheet: `contact-sheet-pr-a.png` (columns: land +12, land +30, correct break, wrong break).

Breaks come from the motbin: the receivers cancel into the shared escape `nuke30_n` / `nuke36_n` (Bco_nuke_n) under
requirement 132 / 133 (TKMovesets2 editor_t7_requirements 'Pressed ONLY Right Punch' / 'Left + Right Punch'), which
`t7_graph_import.py --reactions` now records (it only looked at Esc_* names before).
