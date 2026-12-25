# Rin V1 card alternate + Opening aura/ooze — 2026-12-24

Owner: "His V1 card should also be saved as another alternate and then in
this video he needs his aura and the black ooze the most recent approved
versions of those."

## Cards (audit correction)
- Default: zoom-head first picture, `game/assets/portraits/rin.png`
  860x880 sha256 b0f20e20... (unchanged).
- Alternate V2 standing: `rin-alt-old-v2.png` 900x900 sha256 87542e9d...
  (rin-truth-v2 select card). Prior bake-lock lane had mislabelled the V1
  file as old-v2; corrected here, both saved byte-identical, no resample.
- Alternate V1 seated: `rin-alt-v1.png` 900x900 sha256 72287282...
  (rin-truth select card).
- `select-cards.js` CARD_CONFIG.rin.alternates = [V2, V1]; test PASS.

## Opening Fight Scene effects (runtime, never baked)
- Locked aura PR #2100: normal-expanded 0.012 fresnel rim shell, black
  core [0.015,0,0.03], violet rim [0.30,0.05,0.55], 900 rising particles,
  body clean underneath, after-effect not coating.
- Most recent approved black ooze PR #2113 (stream placement perfect +
  top-teeth collision; PR #2109 stream, PR #2103 throat origin/biological
  pacing): throat behind tongue below uvula, over lower teeth/lips,
  gravity stream, seep/pulse/overflow intervals not faucet, 8.0 Pa.s.
- Wired `opening-fight-scene.js` registry rin.effects + openingFor
  effects{p1,p2}; baked Rin/Zui models preserved untouched.
- Proof video: baked Rin (eb17f233) + Zui, aura shell/particles + ooze
  stream/pool/drips, timing/camera lock unchanged 166f/12fps/13.833s.
  Software per-pixel PBR raster, labelled not in-engine.

## Arena answer (owner question)
Video arena named Liminal Chamber (`arena:'liminal'`, beat card), but
proof background is gradient + grid floor placeholder — NOT the liminal
arena asset. Arena asset hookup/in-engine capture owed.

— Muse Cape
