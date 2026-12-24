# Rin Story Arenas — Tekken 8 Quality Build (2026-12-23)

Owner specs verbatim-faithful: liminal chamber fights 1–3 (Byou/Tou/Sha,
hyperbolic-time-chamber feel); Kai underwater Atlantis; Jin Amazon
rainforest; Retsu pirate ship day → storm grey → dark hazardous black
kraken, evolving past rounds; Zen jellybean Hell × marine Aqualife;
Gyou inferno hellscape; Central Mountain in all story modes; Tree of
Life exists, flesh out/upgrade; all arenas Tekken 8 quality however
possible.

## Built
- `game/js/rin-arenas-data.js` — 7 defs, tier RIN STORY, lighting rigs
  (sky/fog/hemi/sun/rim/fill/charKey/motes/grade), roundStates data.
- `game/js/rin-arenas.js` — 3D builders: layered dressing, animated
  ambient life (fish/jellyfish/rain/embers/bubbles), pirate round
  evolution via `group.userData.setRoundState(round)` (sea darkens,
  ship roll/heave, sails, rain, kraken tentacles scale in), Central
  Mountain seal/9 Nameplates/5 Magatama orbs/throne, upgraded Tree of
  Life (branches/roots/canopy/soul fruit/face-assembly shrine).
- `game/js/stages.js` — defs registered, builders wired (treelife
  upgraded), completion census classified procedural (honest: no held
  GLB/pano source for the 7 new), RIN STORY tier in select.
- Thumbs `game/assets/stages/thumbs/rin-*.png` + tree-of-life refreshed.
- Test `game/tests/rin-arenas.test.mjs` PASS 7/7 locally.

## Honest owed
- Proof images/video are labelled software concept renders, not
  in-engine capture; in-engine capture + owner eye verdict owed.
- Round-state trigger wiring from fight loop (calling setRoundState on
  round change) owed; data + builder hook ready.
- Tekken 8 quality is the bar applied (lighting/ambient/evolution);
  real GLB set dressing / crowd / stage-break transitions still owed.

— Muse Cape
