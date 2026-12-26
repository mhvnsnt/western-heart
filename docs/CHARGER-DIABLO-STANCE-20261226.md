# Charger + Diablo fighting stance (2026-12-26)

Owner V 2026-12-26: Charger and Diablo starting look fine but wrong
poses/stances, not fighting stances. Base = PR #2187 R4 rigs (Charger weights
restored to source, Diablo pivot refit). Geometry/weights/topology untouched;
a real own-bank stance clip was retargeted onto each rig and added alongside
the old held Idle (kept, not replaced, pending owner verdict + runtime wiring).
Nothing pushed by this lane; parent batches.

## Clip sources (own bank, no generic CMU)

- **Diablo** — base Heihachi Mishima (`roster/diablo/CANON.md`; owner rejected
  T3 era, wants T5/T6/T7/TTT2 era). Clip `Stance_T7_Heihachi_He_sKAM00` from
  `game/assets/anim/t7/heihachi/stance.json`: REAL Tekken 7 Heihachi stance
  `He_sKAM00_` / `nahe_he2kam(DVD)`, 90 frames @60 fps loop, file marked
  `for_fighter: diablo`.
- **Charger** — base Blanka replacement (`roster/charger/CANON.md`). **Exact
  gap: no Blanka/SF6 stance clip is held in the repo** (only
  `game/assets/anim/sf6/blanka-animation-names.json` + frame data; BANK-TABLE
  2026-10-20: "no SF clips exist in our stores"). His assigned animation bank
  is `bryan` (`roster/charger/README.md`), so clip
  `Stance_T7_Bryan_Bx_sKAM00` from `game/assets/anim/t7/bryan/stance.json`:
  REAL Tekken 7 Bryan Fury stance `Bx_sKAM00_` / `nabx_bx2kam(DVD)`, 80 frames
  @60 fps loop (that file's `for_fighter` is skull — same bryan bank Charger
  is assigned; named honestly, not claimed as Blanka motion).
- T3 bank stances (`game/assets/anim/t3/{bryan,heihachi}/t3_stance.json`) also
  exist and are what the runtime bank plays today; T7 was chosen for Diablo's
  owner era direction and fidelity. Runtime stance selection/wiring is a
  parent/owner decision — this lane proves the pose on the rigs.

## Method

World-orientation transport retarget: `Wd = A·Ws·A⁻¹·Wbind` per joint (rest
exports exact bind; segment directions and twist transported), A = anatomical
facing alignment measured from bind toes/arms (Charger faces −Z, left −X ⇒
Ry180; Diablo faces +X, left −Z ⇒ Ry90; source skeleton faces +Z, left +X,
identity rest). Map: Spine→Spine, Chest→Spine2, limbs/neck/head direct;
Spine1/fingers/tail keep bind (no source channels). Hips root from clip
`root_t` scaled by rig height, then per-frame grounding shift so skinned-mesh
ymin = 0.000 every frame (sampled verts). Ship GLBs meshopt QUANTIZE as R4;
decode-verified, clip lists preserved (Charger Idle+Stance, Diablo
Idle_r4_grounded+R4_limb_test+Stance).

## Gate (mid-frame, `docs/proof/charger-diablo-stance/gate.json`)

| metric | Charger (f41/80) | Diablo (f46/90) |
|---|---|---|
| lead hand forward of hips | +0.587 m | +0.479 m |
| rear hand forward | +0.040 m | +0.061 m |
| foot stagger (facing axis) | 0.745 m | 0.906 m |
| hand heights L/R | 0.82 / 0.95 m | 0.97 / 0.80 m |
| skinned ymin after grounding | 0.000 | 0.000 |
| edge strain p50/p95/p99 (sampled) | 0.994/1.321/3.276 | 0.999/1.434/2.958 |
| frac edges >1.5× | 0.031 | 0.045 |
| ship GLB | 37,040,352 B sha256 `04f9853a…` | 42,181,912 B sha256 `926c004f…` |

Proof (Blender 4.2.3 Cycles 640×800, individual, software render not
in-engine, ground disc proof-only): `docs/proof/charger-diablo-stance/`
charger/diablo stance front (camera on facing/opponent axis) + three-quarter.
Both read side-on guard: lead hand up toward opponent, rear hand guarding,
staggered grounded feet — vs R4 Idle arms-down standing.

Registry `game/data/charger-diablo-stance-20261226.json`, test
`game/tests/charger-diablo-stance.test.mjs` PASS.

## Honest limits / owed

- Blender software proof only; in-engine capture + owner eye verdict owed.
- Stance added alongside old Idle; replacing Idle / wiring runtime stance
  selection (T3 bank vs this T7 clip) not done — parent/owner call.
- Charger stance is Bryan-bank motion, not Blanka: Blanka stance clip remains
  the named gap until SF extraction lands.
- Attire2 for both not done. Fingers keep bind curl (no source finger data).
- Strain p95 above R4 Idle (deeper stance); no visible stretch spikes at
  proof framing, owner eye decides.

— Muse Cape
