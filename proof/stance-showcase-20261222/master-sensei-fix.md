PARTIAL — fix spec only, in-engine capture still owed.

# Master Sensei (bf-master-sensei) — broken rig + portrait: diagnosis & fix spec

**Status: SPEC ONLY. No fix applied in this lane.** No repo code was run
(source files were read only), nothing committed/pushed. All measurements
below are from my own Python GLB parse (meshopt decode) of
`showcase-batch1/src-models/bf-master-sensei.glb` and the shipped portrait
`stance-showcase/portraits/bf-master-sensei.png`.
Diagnostic image: `master-sensei-diagnosis.png` (same folder).

## TL;DR

1. **The bind pose is not backward-kneed.** Bind knees bend *forward*
   (interior angle L 165° / R 164°, knee +6.2/+6.6 cm ahead of the
   hip–ankle line, toes point +X). The gate's "knee bends backward
   69/51/69° L, 52/43/67° R, R toes dot −0.99/−0.98/−0.96" is a
   **posed/retarget failure**, not bind geometry.
2. **Prime suspect #1 — facing record.** The GLB natively faces **+X**
   (toe/knee/chest mass +X; Left bones at +Z, up +Y), while the bank
   retarget assumes instance space faces +Z. `assets.js` only
   quarter-turns a model if `model-facing.json` records `"+X"`; the
   automatic feet cue **cannot** detect this mesh (I reproduced its
   math: score **0.008**, i.e. "not confident" → defaults +Z, no turn).
   If bf-master-sensei is missing/`+Z` in that table, every bank clip
   is driven 90° off the mesh — exactly the knee-back/toes-back
   signature (same failure family as Star's documented facing bug).
   That table is not in the local snapshot, so this must be verified
   in-repo first. It is a one-line fix if wrong, and it is systemic:
   the whole bf template family shares this skeleton/orientation.
3. **Prime suspect #2 — template skeleton never fitted to this mesh.**
   Joint positions are **identical (max diff 0.0)** to bf-edwin-kennedy,
   bf-kobra and bf-cipher. On Master Sensei's shorter, wider mesh the
   leg pivots sit wrong (details below) — that is the crush/stretch
   2.4/3.4/3.5% and it will remain even after the facing fix.
4. **Weights are not the problem.** Weight sums = 1.0, no zero-weight
   verts, cross-side (L↔R) weight ≈ 0.03%, knee weight transition
   flips cleanly within ~10 cm centred on the knee joint height.
   Crush comes from pivot placement/splay, not painting chaos.
5. **Bank switch to heihachi_ownrig is not a fix** (see §5).
   **Leroy blend is blocked** — no Leroy clips/frame data are held
   (unwired-15), so there is nothing to blend yet (see §6).

## 1. What was measured

- GLB: 12,744 verts, 18,000 tris, 1 mesh (`BANNON_XFER_MESH`, Tripo
  material), 58 skin joints, **0 embedded animations**. Mesh bbox
  x[−0.179,0.179] y[−0.900,0.836] z[−0.562,0.561] (1.736 m tall,
  1.122 m arm span). Node world positions match inverse-bind matrices
  to <1e-6 — the skin is internally consistent.
- Manifest: bank `heihachi`, bones 58, `stanceSource: "cmu-14_01"`
  (generic guard fallback; the heihachi bank stance failed the fit
  gate in `select-screen.js`), armDeg L23/R12. The manifest does not
  record *which* fit check failed (head–hips / arm reach / clavicle).
- Moveset: 11-move stub, tekken_base heihachi, donor ur-char016.

### Leg chain (native GLB axes: forward +X, Left bones +Z, up +Y)

| joint | L (x,y,z) | R (x,y,z) | segment |
|---|---|---|---|
| UpLeg (hip) | 0.026, 0.114, 0.106 | 0.026, 0.114, −0.114 | thigh 0.474 m |
| Leg (knee) | 0.070, −0.349, 0.202 | 0.070, −0.349, −0.209 | shin 0.485/0.486 m |
| Foot (ankle) | −0.011, −0.819, 0.290 | −0.018, −0.819, −0.297 | foot→toe 0.184/0.190 m |
| ToeBase | 0.121, −0.929, 0.356 | 0.121, −0.929, −0.364 | |

Bind rotations: Hips identity; UpLeg local ≈180° about X
(q≈[±0.99,±0.05,±0.05,0.10]); Leg small (q≈[0.01,−0.16,0.13,0.98] L);
Foot large twist (q=[0.09,0.55,−0.48,0.68] L, [0.24,0.32,−0.44,0.80] R);
ToeBase identity. Nothing exotic — a standard Mixamo-style template.

### Why the posed knees go backward / toes flip / skin crushes

- **Facing/axes mismatch (posed direction):** canonical bank skeleton
  faces +Z, left = +X (heihachi_on_jin skeleton note); this rig faces
  +X, Left bones +Z. `analyzeRig` assumes the instance wrapper already
  faces +Z and decides L/R swap from arm X positions. If the `+X`
  quarter-turn is missing, swing alignment transports bank knee flexion
  around the wrong world axis: knees bend sideways/backward in instance
  space and the R foot (already the more twisted bind foot) ends with
  toes dot ≈ −1. The feet-cue fallback cannot save it (score 0.008;
  Edwin/Kobra/Cipher score 0.007/0.009/−0.020 — the cue is blind to
  the whole bf family).
- **Leg splay vs mesh:** skeleton z goes hip ±0.11 → knee ±0.20/0.21 →
  ankle ±0.29/0.30, but mesh dominant-weight centroids go thigh
  ±0.12 → shin ±0.17 → foot ±0.23. The ankle joint lies **outside**
  the mesh slice at ankle height (slice z max 0.284/0.278 vs joint
  0.290/0.297) and ~6.5–7 cm lateral of the foot centroid. Any stance
  that brings the feet in or rotates the shin drags the shoe sideways
  through that lever arm.
- **Knee pivot at the front surface:** knee x = +0.070, while the mesh
  slice at knee height spans x[−0.119,0.101] with centroid x ≈ −0.01
  (L) / −0.02 (R). The pivot sits ~8–9 cm ahead of the leg's centre,
  near the front of the baggy pants. Flexion rotates the calf around
  that front pivot → back-of-knee crush, front stretch. This is the
  most plausible source of the 2.4–3.5% crush/stretch edges.
- **Toe joint is decorative:** ToeBase at y = −0.929 is 2.9 cm **below**
  the mesh sole (−0.900), 5–6 cm lateral outside the shoe
  (foot mesh z max 0.306/0.307 vs toe z 0.356/0.364) and ~1.4 cm in
  front of the shoe front. Skinning agrees it's unused: ToeBase weight
  mass L 1.8 / R 15.4, **0 dominant verts** either side. So foot
  direction is driven entirely by the Foot bone, whose rest direction
  to the toe is diagonal down-forward-out (Δ≈[0.13,−0.11,±0.07]) —
  swing-aligning that against a bank foot-tip direction twists the
  shoe; combined with the facing issue it reads as "toes backward".
- **L/R skinning asymmetry:** LeftFoot mass 402 (430 dominant verts)
  vs RightFoot 526 (518); toe mass 1.8 vs 15.4. The right foot is
  skinned substantially more than the left — consistent with R being
  the side that fails the toe gate in all 3 samples.
- **Arms also outgrow the template:** hand mesh reaches z ±0.56,
  hand centroid ±0.52, but Hand joints sit at z ±0.37/0.38 and finger
  joints ±0.38–0.41 — hands ~15 cm beyond the skeleton. This is
  portrait-visible (splayed, under-driven hands) and a candidate for
  the bank-stance fit failure (arm-reach/clavicle checks).
- Stray unweighted marker nodes (`chest`, `elL/R`, `knL/R`, `ftL/R`,
  `hipL/R`, `shL/R`, `pelvis`, `head`) sit at origin under `Armature`;
  harmless for skinning, worth stripping at re-export.

## 2. Portrait defects (viewed)

320×320 RGBA, alpha bbox x[28,274] y[74,319], 36.8% coverage.

- Pose is the **cmu-14_01 fallback**, not a Heihachi/master guard:
  both hands raised palms-out at head height, elbows bent — reads as
  surrender/startle, wrong characterisation for "Discipline Incarnate".
- **Bust crop hides the broken part**: frame ends at the waist; legs,
  knees and feet — the actual gate failures — are not in the image.
- Hard bottom crop: 152 alpha pixels touch the bottom edge (jacket
  guillotined, no fade).
- Torn black holes inside both elbows (sleeve skinning/geometry gaps
  at the elbow bend), chunky chain/pendant mass, teeth-grimace mouth,
  gaze up-left, thin floaty hair spikes, splayed under-driven fingers
  (matches the hand-skeleton shortfall above).
- Verdict: recapture only **after** the stance passes the gate;
  include a full-body proof frame so legs are visible.

## 3. Fix spec — order matters

### Step 1 (verify first, cheapest): facing record
- Check `game/assets/models/model-facing.json` for `bf-master-sensei`.
  Required value: **`"+X"`**. If absent or `+Z`, set it and re-run the
  leg gate + portrait capture before touching the rig. Audit the whole
  bf-* family the same way (identical template/orientation; several
  bf fighters share the knee-back/toes-back gate signature).
- Log `facingYaw` and `swapLR` into `portraits-manifest.json`, plus
  the fit-gate failure reason string, so the next fallback is
  diagnosable from the manifest alone.
- Acceptance: `stanceSource` becomes `tekken-bank`, knee hinge forward
  on all gate frames, toes dot > 0. If knees still bend backward with
  `+X` confirmed, the next suspect is the `swapLR` interaction with
  the quarter-turn — A/B it in the leg gate, don't guess.

### Step 2: refit leg (and arm) pivots to this mesh
Keep joint names/hierarchy/bind-rotation style; move pivots inside
the mesh (native axes, metres):

| joint | current (L) | target (L) | rationale |
|---|---|---|---|
| UpLeg | 0.026, 0.114, 0.106 | keep | matches thigh centroid z 0.113 |
| Leg (knee) | 0.070, −0.349, 0.202 | **0.015, −0.349, 0.165** | pivot near leg centre, z at shin centroid; y already centred on weight flip |
| Foot (ankle) | −0.011, −0.819, 0.290 | **−0.020, −0.819, 0.230** | inside shoe, at foot centroid z 0.225 |
| ToeBase | 0.121, −0.929, 0.356 | **0.090, −0.875, 0.230** | inside shoe front (mesh x max 0.107, sole −0.900) |

Mirror for R (negate z). Resulting segment lengths ≈ thigh 0.467 m,
shin 0.476 m — close to current 0.474/0.485, so bank retarget
proportions barely move. Similarly extend the arm chain toward the
mesh (Hand z ±0.37 → ≈±0.47, fingers re-spaced to the hand mesh) or
accept the portrait hand splay as a known defect.
Prefer fixing this in the bf intake/template fit (scale/landmark-fit
the template per mesh) rather than hand-editing one GLB, since the
template is shared; a one-off Sensei-only refit is acceptable if the
template lane is blocked, but label it as divergent.

### Step 3: weights — surgical, not a repaint
Existing weights are clean; preserve them outside three bands and
re-blend only: knee band y∈[−0.42,−0.28] (UpLeg↔Leg smoothstep),
ankle band y∈[−0.86,−0.78] (Leg↔Foot), and the front ~25% of foot
verts to ToeBase (0.3–0.6 blend). Equalise L/R foot+toe mass
(currently 402 vs 526, toe 1.8 vs 15.4). Recompute inverse bind
matrices from the refit pivots; strip the origin marker nodes.
Validate: weight sums 1.0, cross-side ≈ 0, toe dominant verts > 0
both sides, bind render unchanged in silhouette.

### Step 4: re-gate + recapture
- Leg gate on heihachi stance + the 3 Dec-21 gate samples: knee hinge
  forward every frame, R toes dot > 0, crush/stretch below the
  current 2.4% floor (target: gate's own pass bar, and no worse than
  clean bf peers).
- Portrait recapture: bust **and** full-body; stanceSource must read
  `tekken-bank`; check elbows/hands at guard height, no hard crop.

## 4. What not to do

- Don't "fix" the bind knee direction — it's already forward.
- Don't repaint weights wholesale — they're the healthiest part.
- Don't credit the cmu-14_01 portrait as a stance capture.

## 5. Bank switch: heihachi_ownrig — A/B only, not a fix

`heihachi_ownrig` is the same divmot13 motion decoded onto Heihachi's
own rig. It was measured as a **turned bank** (knees 137.7° off hips
forward; runtime turns it 180° and swaps L/R), it has no rows pack and
is not wired (`heihachi_on_jin` is the live bank). Switching banks
changes the *source* skeleton proportions; it does nothing for this
mesh's facing record, knee pivot, ankle splay or unskinned toe.
After Steps 1–3, an ownrig A/B on stance quality is reasonable;
before them it would just re-measure the same rig defects through a
second, less-proven bank.

## 6. Leroy blend — blocked, and not a rig fix

Owner direction: some Leroy moves → Master Sensei (currently heihachi
base, 11-move stub, ur-char016 donor). But Leroy is in the unwired-15:
**no graph base/clips held and no frame data held**, so there are no
Leroy clips to blend today — that needs the extraction lane plus the
owner's move picks. A Wing-Chun-flavoured Leroy stance will also load
knees/ankles harder than Heihachi's, so the rig fix (Steps 1–3) is a
prerequisite, not an alternative. Until then the honest state stays:
heihachi bank (once it fits) + 11-move stub, Leroy = pending content.

## 7. Honest state

- Fix **applied**: none. This lane produced this spec +
  `master-sensei-diagnosis.png` only.
- Unknowns that need in-repo/runtime checks: the actual
  `model-facing.json` entry, which fit-gate check rejected the
  heihachi stance, and posed behaviour after Step 1.
- If Step 1 alone turns the gate green, Steps 2–3 are still owed for
  crush/portrait quality, but they stop being blockers.

— Muse Cape (Master Sensei lane)
