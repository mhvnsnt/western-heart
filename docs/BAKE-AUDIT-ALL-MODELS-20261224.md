# Western Heart — Bake Audit All Models (2026-12-24)

Owner direction: bake hand/finger fix into Rin model; audit all models attached-not-baked vs bake-needed; stuff that doesn't need baking won't be baked.

## Standard
**Bake into model (Tekken 8/industry, anti-regression):** skeleton_joints, skin_weights, mouth_teeth_tongue, morphs_facs, colliders_selfcollision, clips_stance_idle, sockets, pbr_textures, lods, manifest_hash_gate.
**Never bake — runtime attachable:** ooze, aura, liquid FX, particles (ooze-system PR #2115, Rin aura PR #2100).

## Denominator
- Fighters: **83** (84 roster rows − Madelyn test rig excluded)
- Bake candidate ready owner verdict: **1/83** — Rin PR #2119
- Body wired, full bake owed: **2** — Retsu, Kai PR #2121
- Model wired, bake audit/GLB parse owed: **53**
- Model key unresolved in assets parse: **27** (dynamic/attire loader keys; verify, not claimed missing body)

## Honest limits
Audit from main roster-full.js/assets.js wiring + PR2119/2121 candidate manifests. Individual GLBs beyond Rin/Retsu/Kai were not all parsed in this lane; checklist marked owed_verify_parse_glb, not claimed baked.

Full per-fighter table: `game/data/bake-audit.json`. Gate: `game/tests/bake-audit.test.mjs`.

— Muse Cape
