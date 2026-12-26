PARTIAL: device eye-check owed.

# Dio dots / molecule look — root cause + attire option (2026-12-24)

Owner: "Dio dots molecules not clean why; make molecule look attire
option all models default OFF clean default diagnose root fix proof."
Signed: Muse Fringe.

## Why Dio looked like dots / molecules (measured, not guessed)

Three separate things stacked up; none of them is the rig or weights:

1. **The Dec 23 proof renderer drew points, not the model.**
   `render_proof.py` sampled vertices and drew a 1.6 px rectangle per
   sampled vertex (170k of 1.15M verts), no triangles. That point-splat
   is the literal "dots" in the panel/video. The game renders solid
   textured triangles; the proof did not.
2. **Dio Attire 1 (Jade God, Tripo) is authored mottled.** Its 4096²
   base-color atlas is thousands of tiny jade-shard UV islands over a
   dense mesh (1,151,790 verts / 1,861,558 tris, hair + robe mass).
   Even rendered solid it reads speckled/molecule next to a clean
   model like Charger. That is the model's own texture, not damage
   from the weight bake (bind silhouette, claws, hair all attached).
3. **The `KHR_texture_transform` scale 16.003664 is NOT a bug.**
   Dio's UVs span 0..0.06248569 (= 1/16.003664); 0.06248569 ×
   16.003664 = 1.00000006. The transform exactly compensates the
   quantized UVs (gltfpack). Removing it would sample 1/256 of the
   atlas corner and destroy the texture. Charger baked GLBs carry the
   same compensated pair. Do not "fix" the scale.

## Fix: molecule look = attire option, all models, default OFF

- `game/js/attires.js` — `moleculeLook(fighter)` defaults **false
  (clean) for every fighter/model**; `setMoleculeLook` persists only
  an explicit ON per fighter (`wh_molecule_v1`), OFF deletes the
  entry. `resolveFighterAttire` carries it into the match.
- `game/js/select-screen.js` — a `MOLECULE · OFF/ON` chip in the
  attire row for **every** fighter, including single-attire fighters
  (the row previously returned early under 2 attires). Toggling
  re-shows the 3D preview immediately.
- `game/js/assets.js` — `createInstance(..., moleculeLook=false)`.
  OFF: clean authored texture, untouched. ON: every texture map
  tiles ×16 (`MOLECULE_REPEAT`) on **cloned** textures only —
  `material.clone()` shares textures, so cloning is what stops ON
  leaking into clean instances of the same model.
- `game/js/fighter.js` — fight + transform model swaps pass
  `char.moleculeLook === true`; anything unset is clean.

## Proof

- `proof/molecule-attire-20261224/dio-clean-vs-molecule.png` — Dio
  Attire 1 solid-triangle render, same mesh/rig/pose/texture:
  CLEAN default (OFF) vs MOLECULE ON, full body + head/torso
  close-up. Eye-checked by Muse Fringe.
- `game/tests/molecule-attire.test.mjs` — default OFF for all,
  per-fighter ON, resolve carries it, OFF restores clean. 2/2 pass.
- Syntax: `node --check` clean on all four edited files.

## Honest limits

- Clean default = the authored Jade God texture rendered solid. It
  is still a jade-shard design; a smoother Dio texture is an art
  repaint, not this toggle. Attire 2 (Classic source port) is
  unchanged.
- In-game select/fight eye-check on device still owed by owner;
  proof here is the solid render + unit test, not a device capture.
- Clean roster % unchanged by this lane (no re-gate run).
