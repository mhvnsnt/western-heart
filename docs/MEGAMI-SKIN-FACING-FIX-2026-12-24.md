# Megami skin / facing / spine fix (2026-12-24) — Muse Fringe

Owner yes Dec 24 00:55 CST: process/run western-heart checkout anyway
despite execution risk; fix Megami skin weights on newest
afro/tattoos/new-face/taller default, mapping/targeting/rig/skeleton/
leg/foot; updated contact + arena closeup; land batched
[skip netlify]; no touch Retsu/others approved.

Base: PR #2114 branch (newest final-combine-v2 default, Jun hinge
re-bake, Parvati hierarchy repair). Eye-check of Dec 23 proof showed
her still hunched horizontal with afro detached-looking: leg gate
passed, torso did not. Root causes measured this lane:

## 1. Jun bank facing -Z (mapping/targeting)
FK of every bank clip in canonical +Z frame: head, hands and feet all
behind hips (stance mid head z-0.39, feet z-0.48/-0.68). Whole-bank
root-only yaw180 (`tools/anim/jun_bank_yaw180_dec24.py`): 12 clips +
114 rows, frames/segments/locals unchanged. walkFwd (Asuka shared
clip, stride/head facing -X) root yaw+90 instead. After: stance head
z+0.06..+0.39 guard front, hands front, stride along Z.

## 2. Spine-pitch correction folded Parvati torso (rig/skeleton)
`_targetLinePitch` in `game/js/t3anims.js` treated the Hips track
(local to its parent) as world. Megami's Hips parent `master` is
rotated -90° X in model space, so pitch was mis-measured and the
counter-pitch folded her torso horizontal (stance head y0.94 = hips
y0.95). Fix composes parent model-space rest rotation first;
identity-parent rigs unchanged. After: stance head y1.30, heavy
y1.42, crouch y1.33, light y1.17 (hips ~0.95-1.02) — upright guard.

## 3. Skin/hierarchy weights (model)
`tools/anim/megami_skin_repair_dec24.py`, JSON-only, bind globals
preserved, served sha256
`bbb1ad5485e7dd38a672ae2f9ada95548590cfb82898113715be7253dcb36af8`:
- `glam_lashes` was an unskinned scene root (never followed head;
  bbox top stuck y1.541 every clip) -> under Head.
- `chest.twk` (pectoral/breast/torso weights) hung off Spine2 ->
  under Chest, follows Chest driver.
- `left1/right1/back1` (Left2/Right2/Back2 carry Top collar weights)
  hung off Head, top followed head rotation -> under Chest.
- `Torso-6` (Full strand geom 368k tris) + `AngelAfroDomeMat`
  near-zero metallic black -> authored flat hair colours, metallic 0.
  Texture gate now PASS (was FAIL mesh_3/mesh_12).
Weights audit: all skinned prims weight-sum 1.0, no zero/non-normal;
left/right dominant verts on correct sides; afro skin follows Head;
leg/foot .twk chains under core leg bones (Dec 23 repair intact).

## Proof
- Clay (game path) stance/walkFwd/light/heavy: texture PASS
  133324/2185472 textured + 2052148 authored flat; leg gate PASS
  6/6 frames every clip. `proof/megami-skin-facing-20261224/`.
- Panel + arena closeup video in your_files:
  `western-heart-megami-skin-facing-fix-20261224-panel.png`,
  `western-heart-megami-skin-facing-fix-20261224-arena.mp4`
  (eye-checked; before panel hunched vs after upright guard).

## Honest remaining
- Clay afro red / face black is rasterizer artifact; real render
  afro near-black, GNM glam texture present in GLB.
- Walk extreme frame reads diagonal (source walk root height/lean);
  stance clip is kamae_test with root travel, as baked.
- Lashes bind y1.517-1.541 vs eyes y1.596-1.617: placement named,
  not moved without owner/source verdict.
- Bucket upload of served 35 MB file + owner in-game verdict owed.
  Clean % unchanged until batch merge, re-gate, owner verdict.
- Retsu and other approved fighters untouched; t3anims pitch fix is
  identity for rigs whose Hips parent is unrotated.

— Muse Fringe
