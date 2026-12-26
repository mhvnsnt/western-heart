# Slice restored to perfect base — straightened candidate REJECTED (2026-12-26)

Owner verdict on the candidate: "Slice is looking messed up on his arm...
I think you did the wrong thing when I said his arms were twisted I think
you misunderstood."

He is right. The misunderstanding: the lane treated "arms look twisted" as
"straighten the whole bind" and counter-rotated hips/spine/shoulders/legs/
feet into a front-facing T. That smeared both shoulder roots (dark blend
smear where torso- and arm-weighted verts cross) and changed the approved
pose/framing. That candidate is **withdrawn/rejected**: its proof images and
candidate tool are removed from this PR, nothing from it is baked, posed, or
shipped, and it must not be re-applied without explicit owner instruction
naming Slice and the exact change.

## Restored perfect base (the only Slice)

Slice is restored to / remains exactly the owner-perfect locked base from
PR #2187 — it was never overwritten, and this PR re-verifies it:

- Path `roster/slice/attires/attire1/model-rigged.glb`, 49,048,264 B
- sha256 `8d944cddcd65bbb213f68f8c7749d2b61058c2042bf654f7d4b7f8d91c937b69`
- Lock `game/data/slice-approved-lock.json`; gate FAILS on any byte change.

## Correct arm diagnosis (measured on the perfect base, no change made)

- Skeleton: clean symmetric T — shoulder/hip joint lines 0.0°, upper arms
  and forearms straight out to the sides, elbow heights 1.445/1.445, hand
  heights 1.450/1.450. Arms are level, not twisted in the skeleton.
- Mesh: authored bind is a gait-turned pose over that skeleton (skull/waist
  facing yaw ~50°, lower chest 44°, feet 68°; shoulder centroid line
  −10.8°, forearm/hand line −0.1°). So the distal arms run straight while
  the chest/head/pelvis underneath are turned — that contrast is what reads
  as "one arm going one direction, the other another" on a front card.
  It is the approved bind pose, not an arm weight/skeleton defect.
- The arm defect the owner just saw (shoulder-root smearing, arms reading
  messed up) was introduced by the rejected candidate's counter-rotation,
  not present in the perfect base — see restored shoulder/arm zooms.

Conclusion: no model change. If the owner later wants only an arm-local
adjustment (not whole-body straightening), that is a new explicit
instruction naming Slice and the arm; until then Slice stays perfect/locked.

Proof (perfect base only): `docs/proof/slice-restored/`
- `slice-restored-perfect-front.png`
- `slice-restored-shoulders.png`
- `slice-restored-arm-viewer-left.png`
- `slice-restored-arm-viewer-right.png`

Registry: `game/data/slice-twist-diagnosis-20261226.json`
Gate: `game/tests/slice-twist-diagnosis-20261226.test.mjs`
Honest limit: software render proof, not in-engine; dynamic-clean unchanged.

— Muse Cape
