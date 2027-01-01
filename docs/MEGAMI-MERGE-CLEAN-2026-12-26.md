# Megami merge-clean — So Real on top, Western Heart kit underneath (Dec 26, 2026)

Owner Dec 26 08:23-08:24 CST: did bringing the So Real default over get
rid of Megami's fight pose, animations, movesets and files? Merge
together cleanly ALL So Real stuff + ALL Western Heart Megami
moveset/animation bank/fight stance/poses, So Real walking/idle
included, So Real model/hair/clothes on top as default. Fix hair
clipping through body and clothes clipping; hair physics + collision,
body self-collision, clothes self-collision on body, all cleaned up.
Bake everything that needs baking, keep editable source /
lock-fix-unused, do not bake what should stay editable.

## Audit answer: nothing was removed

Verified on main `c64b7fb` (PR #2182) before this lane's edits:

- Character entry intact: `game/js/roster-full.js` id/moveset/model
  `megami`, base Jun Kazama, SEALED DOOR SURGE, stats/AI unchanged.
- Moveset intact: `game/assets/movesets/megami.json`, 304 moves,
  Jun TTT2 kit, GEN/IZU stances, specials, canon moves. 168 moves
  carry `ttt2:jun:row:*` anim refs.
- Animation bank intact: `fighter.js` FIGHTER_BANK `megami: 'jun'`;
  `game/assets/anim/t3/jun/` stance (t3_neutral), walkBack, crouchHold,
  light/medium/heavy/grab, jumps, sidesteps, backdash, rows.pack
  (114 decoded Jun rows), hit_frames, skeleton.
- Fight stance/pose intact: idle state plays Jun `t3_neutral` loop.
  Attacks play real Jun row clips matched by button/limb/level/startup
  (`_attackClipPlan` match tier) plus generic light/medium/heavy/grab.
- Attires intact: Attire 1 ROSES & BOWS (So Real A2 + Flora default,
  sha256 `4ba4165b...a16fec`), Attire 2 SHRINE REGALIA (A1 + afro,
  sha256 `3c20fa6a...fd54ae9`), exclusive, never stacked.
- Old models kept in repo (`model-rigged*.glb`, `model.glb`,
  `model-blend-master.glb` in attire1), retired from served keys,
  UNUSED_DO_NOT_USE as default. Nothing deleted.

## Gaps found and fixed in this lane

1. **So Real walk/idle were baked but unreachable.** Both GLBs embed
   `MegamiWalk` (1.333 s) + `MegamiIdle` (4 s); the engine only
   instantiated clips named Idle/Walk/Run, and the Jun bank has no
   `t3_walk_fwd.json`, so forward walk stance-slid in Jun stance.
   Fix: `applyEmbeddedSlots` (t3anims.js) gap-fills `walkFwd` from
   `MegamiWalk` at fight bind (fighter.js) and select preview
   (select-screen.js); `assets.js` aliases MegamiWalk/MegamiIdle as
   embedded Walk/Idle. Jun stance, walkBack, crouch and every attack
   stay the bank's; MegamiIdle never replaces the Jun fight stance.
   Gap-fill only: a bank clip always wins its slot.
2. **Attire 2 lost the Jun retarget corrections.** RETARGET_PROFILES
   had `megami` + `megami-attire1` but not `megami-attire2`, so A1+afro
   retargeted without bankYaw -90 / leg-frame / ankle corrections.
   Fix: identical profile registered for `megami-attire2`.
3. **Baked hair collision was never loaded.** `customization/
   collision/megami/` (capsules + body SDF + strands) existed with zero
   game-code callers; Flora/afro hair collided only with a default
   head sphere. Fix: fighter-depth.js loads the baked set at match
   start and hands it to her hair-spring system (SDF contact + head
   sphere + neck/shoulder capsules; fitted Spine2/upper-arm capsules
   measure 0.28-0.33 m radius — percentile fit over torso verts, not
   anatomical — and are excluded at load so hair rests on the SDF
   surface instead of floating). Collision data re-baked Dec 26 from
   the So Real default GLB with tools/collision/bake-collision.mjs
   (previous bake was from the old pilot model); SDF region
   head/neck/shoulders/chest, voxel 8.5 mm, zero-level fidelity
   mean 0.7 mm / max 3.7 mm.

## Collision / clipping state, plain

- Hair physics: spring-bone chains (Flora bangs/back sections, afro
  hair chains) stepped per frame in a fight, now with baked SDF +
  capsule contact against head/neck/shoulders/torso.
- Body self-collision: universal limb-capsule PBD (limb-collision.js)
  already attached to every fighter; Megami's canonical bone names
  qualify, no registration needed. Unchanged.
- Clothes: A2/A1 garments are fitted skinned meshes (conformed
  weighted rest-transform, weights untouched). There is no garment
  cloth sim in-engine (cloth-hair XPBD sheets are grid cloth, not
  skinned garments; tagging A2 would spawn a floating sheet, so it
  was NOT fake-tagged). Garment contact = fitted skinning + limb
  capsules + measured penetration below.
- Penetration measured (bind + MegamiWalk/MegamiIdle frames, signed
  distance to body shells; sign is closest-normal on non-watertight
  shells, so counts are indicative, not zero-claims): Flora hair
  inside-body verts are dominated by cap/scalp roots (intentional
  seating) plus card tips at shoulders; choker/pantie/garter sit
  outside or at shell contact (max ~5 mm); stockings/gauntlets show
  small inside fractions at leg/arm contact during walk. Exact
  per-part/per-frame numbers: proof/megami-merge-clean-dec26/.
  Penetration is NOT claimed zero; the runtime fix is the SDF hair
  contact above plus fitted garments. Remaining visible-defect list
  unchanged: gauntlets oversized, afro grey + white scalp patch,
  lash refit, tiger eyes, face shadow under Flora.

## Bake / editable split

- Baked (locked, hash-verified): So Real default/alternate GLBs
  (assembly, hair seating, fitted clothes, MegamiWalk/MegamiIdle),
  collision SDF + collider JSON (re-baked from default GLB).
- Kept editable (not baked): moveset JSON, Jun bank clips, retarget
  profiles, embedded-slot registry, hair-spring parameters, attire
  ladder, wardrobe registry. Old squashed default stays
  UNUSED_DO_NOT_USE, kept in repo, nothing deleted.

## Proof

- test/megami-merge-clean.test.mjs: 4/4 pass (walkFwd gap-fill both
  attires, bank clip never overridden, unknown model no-op, attire2
  profile = attire1).
- game/js/collision.test.mjs: 11 pass. hair-spring.test.mjs cannot
  run in the sparse audit tree (missing vendored three path), not a
  code failure; CI runs it in the full tree.
- Panels/video: proof/megami-merge-clean-dec26/ (front/side/back,
  hair/clothes closeups, walk) + Dec 25/26 assembled panels and
  Megami walk video (GLB hashes unchanged).
- In-engine capture owed: headless Chrome on this box is blocked by
  WebGL domain policy and review-stage.html imports an OrbitControls
  addon that is not in game/vendor; stance/walk/attack capture in the
  actual game remains on the board, not claimed done.

— Muse Fringe
