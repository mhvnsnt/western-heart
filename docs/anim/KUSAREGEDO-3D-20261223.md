# How 3D Yokai Kusaregedo moves (Burger forms) — 2026-12-23

## Answer first
Kusaregedo has **no 3D model anywhere**: Samurai Shodown V/V Special/V
Perfect/VI only (2D sprites), not in SamSho 2019, no community 3D rip
found (search 2026-12-23: wiki/fandom/Polycount concept thread only).
So 3D movement is built, in two stages:

1. **Bridge (built now, this PR):** held decoded SSV sprite -> alpha-relief
   textured 3D mesh (front/back shells, depth from silhouette) -> measured
   13-bone skeleton (hips/spine/chest/head/jaw/tongue/bone-blade arms/legs)
   + smooth skin weights -> 10 animation clips whose durations and hit
   windows come from the real MUGEN `.air` actions/Clsn boxes already wired
   in PR #2052. Runtime `game/js/kusaregedo-3d.js` maps each Burger-form
   yokai move (`sprite_anim: kusaregedo:<action>`) to its 3D clip, warps it
   onto move startup+active+recovery, scales/tempos per form
   (Speed Demon 0.82x/1.25 tempo, The Mouth 1.0x/0.91, Demon 1.22x/1.0),
   and falls back to the sprite billboard for actions without a clip.
2. **Final quality (swap-in, no runtime change):** owner-approved T-pose
   concept (same flow as Rin/Retsu/Kai) -> Tripo/Hunyuan image-to-3D ->
   UniRig (MIT, creature-capable) or Tripo auto-rig -> rename bones/clips
   to this manifest -> replace `kusaregedo-3d.glb`. Pose transfer option:
   DWPose/MediaPipe landmarks per sprite frame -> BVH -> retarget, to get
   his exact SSV poses on the 3D body; Bob T7/T8 clips retarget for the
   non-yokai Burger kit as already wired.

## Built denominators
- Mesh: 7,600 verts / 14,064 tris, sprite texture, alpha-mask, double-sided.
- Rig: 13 bones, top-4 smooth weights, jaw+tongue+bone-blade separate
  (Flying Head detaches head bone; tongue lash extends tongue bone).
- Clips 10/10: stance, walk, crouch, ground_slap (act200, hit 0.183s),
  bone_slash (240, hit 0.383s), tongue_lash (460), throw (800),
  heretic_brand (1100), vomit (1200), flying_head (3100). Durations =
  action ticks/60 from held data, not invented.
- Test: `game/tests/kusaregedo-3d.test.mjs` PASS.
- Proof: rotating stance + clip poses rendered from the GLB skinning
  (CPU splat, labelled — not in-engine capture).

## Honest limits
- Relief mesh is a bridge, not Tripo quality: side/back read as shells,
  flying-head stretch at full detach, pixel texture. It moves in 3D today
  and proves rig/clip/runtime; final body is stage 2.
- Actions without clips (specials 1000/1300/1400, jump/air normals) still
  use sprite billboard fallback — named, not hidden.
- In-engine capture owed (browser lane); runtime is unit-tested only.
- Fighter.js hook: call `Kusaregedo3D.playMove(move, formId, facing)` before
  sprite fallback; not yet spliced into fighter.js (stacked PR, avoids
  conflict with #2052 fighter.js edits).

— Muse Cape
