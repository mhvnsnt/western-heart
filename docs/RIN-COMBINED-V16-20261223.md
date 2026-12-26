# Rin COMBINED v16 — one model, one picture — 2026-12-23

Owner asks: (1) black mouth stuff clipping out back of head / under
chin / side of neck — fix containment, keep black inside mouth;
(2) combine with fixed animated pose/rig in ONE model + ONE picture;
(3) arms like source Tripo model (v13 armpit fix rejected, worse),
legs v11, hand/finger weights fixed.

## Combined from
- **v15 armpit/arm** (PR #2084): v13 rejected weights reverted,
  shoulder/elbow pivots on measured arm centreline (x≈-0.055), axilla
  tucks with arm. No football/bowling ball under armpits.
- **v14 hands** (measured pivots/weights), **v12 twist**, **v11 legs**.
- **Contained mouth** (this lane): v10 lining was a whole-head-shell
  copy (372k verts, jaw-weighted) — that was the black phasing through
  back/under jaw. Replaced with a contained oral bag (1,536 verts,
  rear x=-0.033 vs rear shell ≈-0.058, lower sides tapered in so the
  jaw-open hinge gap cannot reveal it beside the neck, front rim
  widened behind teeth, lower half 40% jaw-blend), GNM sock shrunk
  inside (|z|≤0.040), tongue/uvula unchanged (already contained),
  black material only on 3,433 front-interior body faces (exterior
  back/cheek/ear faces stay skin). Goo weights jaw/head blended so
  strands stay on chin; ooze separate mesh/clip, not baked. Aura is
  engine after-effect only, not baked.
- **FACS v17 masked morphs** (PR #2085, head-attach): 9 targets
  (AU25/26/27/12/20/10/16/17 + creepy grin) ported verbatim (same
  2,523,898-vert order) + facs_mouth_open/talk/creepy_grin clips
  (weights + jaw channels; lip/cheek joint channels dropped, morphs
  carry lip stretch).
- Original Tripo topology/texture preserved (no simplify/retopo/
  flat-shade), measured aperture + teeth stay, 73 joints, 14 clips
  incl. kunimitsu_stance (animated, not T-pose), creepy_smile,
  finger_curl.

## Audit
- Cavity containment (magenta-painted cavity parts, jaw peak,
  640×640): front 38,291 px (black inside mouth, wanted);
  **back 666, back-low 0, side 624, side-low 598** (exterior,
  was 17,314 back before taper; residual is jaw-hinge speck).
  Front-low/under-chin counts are mouth interior seen from front.
- Bag bounds x[-0.033,0.048] y[0.281,0.346] |z|≤0.059;
  sock x[-0.039,0.021] y[0.287,0.331] |z|≤0.040.
- Arms v15 frame0: strain p50 0.0272 / p95 0.7957, edges>50% 20,313.
- Hands v14 stance f0: strain p50 0.001 / p95 0.447, edges>50% 8,337.
- GLB `roster/rin/source/rin-kunimitsu-combined-v16.glb` in 20 parts
  (`cat *.part* > glb`), 160,262,628 bytes, sha256 in manifest;
  parts reassembly verified; all 9 morphs decode.

## Proof (software render, not in-engine)
- `docs/proof/rin-combined-v16-proof.png` — ONE picture: full-body
  Kunimitsu stance + creepy smile (arms/hands), mouth open black
  cavity front, back of head clean, side neck/under-jaw clean,
  under-chin low clean.
- `docs/proof/rin-kunimitsu-v16-animated.gif` — stance + creepy smile.
- Build `docs/build_combined_v16.py`, render `docs/render_v16.py`,
  gate `game/tests/rin-combined-v16.test.mjs` (PASS locally).

## Honest owed
- In-engine capture + owner eye verdict.
- Pink inner-cheek corners still visible at grin corners (black deep
  centre; corner interior faces not yet blackened without risking
  exterior cheek patches).
- FACS lip/cheek joint channels not ported (joints absent in v15
  rig); morphs carry the stretch.
- Merge green-only; stacked on v15 (#2084) / v17 (#2085) lanes.

— Muse Cape
