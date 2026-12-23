# Megami updated model wired (2026-12-23)

Owner order 2026-12-23 14:21 CST: use the most recent updated Megami
(afro, tattoos, different face, taller); stop using the old model.

## Identification across repos (exact)

- `mhvnsnt/physics-playground-pwa`: Angel Megami line — afro refit v4
  (PR #274 merged 2026-11-19, final GLB on release), V25 graft
  (PR #187, merged 2026-11-16), angel-megami-v2 tattoo proof set
  2026-11-10, LAFAN1 MegamiV25 2026-11-17. No Megami files in
  `Physics-sandbox-playground-` or `blend-physics-playground`
  (tree search 2026-12-23: 0 hits each).
- `mhvnsnt/western-heart` newest Megami model: **megami-final-combine-v2**
  built 2026-11-20, deterministic rebuild verified 2026-11-23,
  staged 2026-11-26 on release `megami-model-pieces-20261126`.
  Whole GLB 143,584,388 B, sha256
  `f464e6d7b7298f5603a79b78ae3ccd7b42647c8412dc570efc2be24ca9a6ba9d`
  (reassembled from part_00 `318cea2b…` + part_01 `c3c027e0…`,
  re-hash matched 2026-12-23). Contents: V25 graft head/face +
  v25 neck + v5 body, afro v4 refit-final default hair
  (`megami-hair-angel-afro-REFIT-FINAL.glb` 81,362,832 B,
  sha256 `b671d07e…`), lashes v8, 14 tattoos, 510 nodes,
  470-joint Parvati rig + 21-joint afro skin.
- Old served model: `roster/parvati/attires/attire1/model-rigged-cdn.glb`
  17,528,996 B, sha256 `8fdeeb5b…`, last touched 2026-11-16
  (CDN pack batch), measured bbox height 1.395 m. It stays in the
  repo untouched but is no longer served for Megami.

## Wiring

- Served file: `roster/parvati/attires/attire1/model-final-combine-v2-cdn.glb`
  (gltfpack `-cc -kn -km` pack, ~35 MB, sha256
  `87738aae22e66a9e3fa2779a2c02974c2d09fbb75b9b7bdc18ea6703cd1b8f0b`).
  `game/js/assets.js` keys `megami` + `megami-attire1` point at it;
  character select (roster-full `model: 'megami'`), moveset
  (`game/assets/movesets/megami.json`, Jun bank, 12 actions bound)
  unchanged. Added to `OVER_CAP_REMOTE_FIRST` in
  `game/js/asset-config.js` (over the 25 MiB Pages cap, remote-first).
- Two source-exact adaptations for the game renderer, bind pose
  preserved: (1) AngelFace/AngelBody default morph weights (=1 in
  the source GLB) baked into base positions/normals and those two
  targets removed (474 other morphs kept) — the taller graft shape
  is now the base shape in every renderer; (2) afro `head` joint
  reparented under body `Head` with bind world transform preserved
  (delta < 5e-7), so the afro follows the head in animation
  (all afro vertex weight is on head/hair bones).
- Measured new bbox height 1.855 m (afro top); afro head joint
  1.629 m vs body Head 1.480 m — the taller graft, as ordered.

## Proof and honest gate state

- `proof/megami-updated-20261223/panel.png` (bind front/side/back,
  stance, light through the game's own clay path, plus the Nov 26
  final-combine real render) and
  `western-heart-megami-updated-arena-20261223.mp4` in your_files.
  Eye-checked: afro seated on head in bind and follows head in
  stance/light; outfit/tattoos as authored. Clay rasterizer shows
  afro red / face black — artifact (afro material is near-black,
  no vertex colours; GNM glam texture verified present); the real
  render panel shows the authored look.
- Leg gate FAIL is pre-existing on old and new model alike
  (Dec 22 60 Hz gate: L ankle 101°, R ankle 83°, R knee backward
  65°; crush stance 0.9% / light 1.8%). This lane does not claim
  Megami clean and does not move board item 7: roster selectable
  84/84, clean 19/83 = 22.9% on main, unchanged until the merged
  batch re-gates and the owner eye-checks in game.
- Remaining named: Megami leg/ankle retarget fix (Jun bank on
  Parvati rig) to Pantera standard; bucket upload of the new
  35 MB file for the remote base; owner in-game verdict.
