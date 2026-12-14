# Pond and Ryusan: their real Tekken 7 move clips (2026-12-14)

Rendered with `tools/anim/clay_render.mjs` (flat clay, the game's own animation path in Node, no browser). It proves
the skeleton, the retarget and the clip, not the look. Every sheet here was looked at before commit.

## What changed

- **Pond (Master Raven T7, `frv`)** and **Ryusan (Lucky Chloe T7, `dnc`)** had 27 real T7 move clips each. Their
  full T7 move graphs were already in the repo (`game/assets/anim/t7/frv/`, `dnc/`, from the
  `smutbase-t7-banks-pond-ryusan-20261103` work) but no one had wired them.
  `tools/moveset-merge/t7_fighter_wire.py --graph --packdir <bank> --slot-free` resolves every source move on that
  graph (damage + first active frame must match), merges the clips into the pack the fighter already loads, and
  slots the rows so a press reaches them.
  - Pond: pack 27 → 112 moves, 77 clips; 110 of Pond's 362 move-list rows now play a real T7 clip.
  - Ryusan: pack 27 → 132 moves, 57 clips; 131 of 316 rows play a real T7 clip.
- **Retarget fix for split rigs** (`game/js/t3anims.js` analyzeRig / retargetT3Clips). Ryusan's Rigify export hangs
  the limbs off a control chain (torso → ORG-spine) that is not under the bone named Hips; Tobi's arms and spine hang
  off `hip-ctrl`, beside Hips. The hips height track only lifted part of the body, and on Ryusan the neck walk
  climbed past Hips to the rig root and turned it with every flip, so her f+4, d/b+4 and every flip sank up to 3.5 m
  under the floor (those two were already on main). Now the height track goes on the common ancestor of the whole
  body, the real pelvis takes the hips rotation, and a pelvis-attached tail turns with the hips. Rigs whose Hips is
  the body root (every other fighter) are unchanged.

## Checks

- `node tools/anim/t7_pack_model_check.mjs --fighter <id>` (every pack move on the fighter's own model, lowest
  skin-weighted bone ≥ -0.15 m): pond 112/112, ryusan 132/132 (was 121/132 before the retarget fix), pantera 178/178.
- `test/full-movelist-combos`: pass; move-list rows a press reaches: Pond 230 → 272, Ryusan 75 → 160, none lost.
- `test/t7-moves-0x64`, `test/moveset-index-sync`, `test/no-wrong-body`, `tools/moveset-merge/tests/test_t7_fighter_wire.py`: pass.

## Files

| File | Shows |
|---|---|
| `pond_up3p4_*` | Pond u+3+4 (new): jumping kick, feet clear the floor and land |
| `pond_dfp1p2_*` | Pond d/f+1+2 (new) |
| `pond_2-4.mp4` | Pond 2,4 string step (new) |
| `ryusan_fp3p4_flip_*` | Ryusan f+3+4 flip: hands to the floor, over, and back up, no sinking |
| `ryusan_fp4_axe.mp4` | Ryusan f+4 axe kick (on main, sank 3.5 m before the fix) |
| `ryusan_dfp3p4-3_sheet.png`, `ryusan_ufp2.mp4` | Ryusan new string and jump moves |
| `ryusan_ko_sheet.png` | Ryusan's bank knockdown: she reaches the floor and gets up |
| `tobi_ko_BEFORE_sheet.png` / `_AFTER_` | Tobi's knockdown before: torso stays standing, legs stretch into a pillar; after: the whole body goes down |
