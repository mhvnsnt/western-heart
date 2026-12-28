# Dio — R2 skeleton change reverted, approved Dio restored (2026-12-26)

Owner verdict: Dio was fine in round 1; round 2 should not have changed him.
Why it happened: lane C measured the R1 bind mesh arms-out facing -Z while the
R1 skeleton pivots sit in a posed stance, and refit all 66 pivots + reweighted
+ Ry180-rotated the mesh to bake Akuma clips. That violated the owner verdict
("Dio looking fixed, now get his animations and attacks on him" = animations
only). Reverted.

## Restored
- `roster/dio/attires/attire1/source/dio-a1-jade-god-rigged-refit.glb` is again
  the exact round-1 file (git blob 0742cccd9653aff69864e9f1f7f2f6003afa66dd,
  19,082,672 B, sha256 1ba6b98e18c6582f3211b6de5b8bb54401a85299ad107fa32102cd28da3342f4):
  mesh, skeleton, pivots, weights, facing -Z, L/R names all as owner approved.
- Proof: `docs/proof/dio-revert-r2/dio-bind-front.png` (Blender Cycles bind,
  same Dio as round-1 dio-fixed.png).

## Animations/attacks kept — as bank, not baked into a changed skeleton
- Held Akuma set stays wired from repo bank: stance
  `game/assets/anim/t7/mrx/stance.json` (643f), 20 generic slots
  `game/assets/anim/t3/akuma/`, moves pack `game/assets/anim/t7/mrx/moves.pack.json`
  (40 moves / 26 attack clips), graph bank 532 clips. Runtime retarget
  (`game/js/t3anims.js`) drives the restored rig.
- Honest limit, measured again 2026-12-26: transplanting the 46 R2-baked clips
  directly onto the R1 skeleton streaks/shears the mesh (stance + attack
  renders discarded, not shipped). Baked clips on Dio therefore require either
  owner-approved rig change or runtime retarget proof in-engine — owed, not
  faked. UNMAPPED unchanged: pack-skipped inputs, 119/159 rows beyond pack,
  Crime Scene + Hunger/Raging Demon pending.
- Dynamic-clean stays 19/83; in-engine stance/attack capture + owner eye
  verdict owed. Other five R2 fixes untouched.

— Muse Cape
