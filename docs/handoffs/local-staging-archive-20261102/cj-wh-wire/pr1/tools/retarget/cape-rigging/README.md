# tools/retarget/cape-rigging — Cape Jones rigging, wired into Western Heart

Wiring PR 1 of 2 from the tools audit (`docs/handoffs/TOOLS-AUDIT-20261102.md`,
plan item 3, first half). The audit counted cape-jones `tools/rigging/` at
43 files and `tools/retarget/` in western-heart as the existing retarget home
(`retarget_tekken.py`, `tekken-bonemap.json`, `tekken_skeleton_base.json`,
`tests/`). That is why this lands in `tools/retarget/` — not in a new
top-level rigging directory, and not in `tools/auto_rig/` (which is WH's
refit/skin-repair pipeline, not a retarget home).

## What was wired, and what was adapted

| CJ source | WH adaptation here | What changed and why |
|---|---|---|
| `tools/rigging/joint_detect.py` | `cape_rig.py: detect_joints()` | Same slice + grid-cell cluster + radius-profile method (thigh bulge / knee pinch / calf bulge / ankle pinch, crotch = highest two-cluster slice). Absolute CJ heights (0.925 m, waist hard-coded 0.56 m) became height fractions, so it works on WH-scale characters. Stdlib only (CJ used numpy + `/tmp/cj_verts.npy`). |
| `tools/rigging/blenrig_fit.py` | `cape_rig.py: fit_blenrig_guides()` | Same guide table (torso chain, per-side limbs, poles, 4×5 + thumb×4 finger segments). Joint sources switched from CJ's `joints.json` to WH 52-template joints; up axis moved Z→Y; pole offsets converted CJ→WH (elbow pole behind = WH +Z, knee pole in front = WH −Z). 86 guides, not CJ's 87 — see below. |
| `tools/rigging/blenrig_warp.py` | `cape_rig.py: warp_bones()` | Same method: similarity transform per guide (rotate + uniform scale + translate from rest segment to fitted segment), every other bone endpoint warped by its nearest guide. Stdlib quaternion math instead of `mathutils`. |
| `tools/rigging/weight_cage.py` | `cape_rig.py: cage_weights()` | Same zone engine: locked bones (head/hands/feet/chest) snap to weight 1.0, stretch bones get 1/d² falloff, max 4 influences, normalised to sum 1.0. Stdlib instead of numpy; the Blender vertex-group writing step is owed (below). |

## The 71-joint question — read this before extending the map

The wiring brief said the target is a "71-joint MB-Lab skeleton". No
71-joint skeleton file was found in western-heart main: a code search for
`71-joint` returned 0, `tools/mb-lab/README.md` describes MB-Lab as a
parametric body source that is *retargeted to* the WH canonical rig (it names
no 71-bone list), and the verified in-repo WH skeleton is the 52-joint
Mixamo-style template in `tools/auto_rig/backends/skeleton_template.json`
(Y-up, faces −Z, 1.8 m). This PR therefore maps onto that 52-joint template,
and `cape_rig_map.json` records the discrepancy explicitly. If a 71-bone
MB-Lab skeleton JSON lands, extend that JSON file only — `cape_rig.py`
reads joint names, it does not hard-code a bone count.

## Unmapped / toon-only

See `cape_rig_map.json` → `unmapped.cj_only`. In short: CJ's face guide
(`face_mstr_str`, the 87th guide) has no WH 52 counterpart (WH face is
MB-Lab morphs); the cape chain, BlenRig control/non-deform bones, the MDEF
cage object, and wrist-blaster/prop bones have no WH skeleton counterpart.
None of these were invented as WH bones to make the counts match.

## Run it

```bash
# proof tests (pure python, no Blender, no numpy)
python3 tools/retarget/cape-rigging/tests/test_cape_rig.py

# tiny demo + map summary
python3 tools/retarget/cape-rigging/cape_rig.py --demo
python3 tools/retarget/cape-rigging/cape_rig.py --map tools/retarget/cape-rigging/cape_rig_map.json
```

## Still owed (Blender step — not claimed as done)

Import a WH GLB in Blender 5.2.3, add a BlenRig biped (BlenRig 6, GPL-3.0,
via the addon — not vendored here), apply the fitted guides, bind the cage
(dual-quaternion cage→armature, MeshDeform character→cage, CorrectiveSmooth
as in CJ `bind_all.py`), and render a pose proof. That step needs a real WH
GLB fixture and a Blender session; the CJ originals are tied to Cape Jones
`.blend` paths (`cj_blenrig_raw.blend`, `cj_custom_rig.blend`) and cannot be
run as-is on a WH model. The pure-python core above is the part that is
wired and proven here — see `PROOF-20261102.md`.

## Licence note

BlenRig 6 is GPL-3.0 (CJ `tools/rigging/README.md`). This PR does not vendor
BlenRig; it adapts CJ's original scripts, which the CJ README states are
original code for that project. If BlenRig is ever vendored into WH, its
GPL-3.0 terms apply to that copy.
