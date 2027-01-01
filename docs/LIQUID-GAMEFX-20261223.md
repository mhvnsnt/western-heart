# Liquid game-FX upgrade (2026-12-23)

Owner: keep upgrading liquid HQ to actual liquid; what games help?
Answer: pull **techniques** from games we own/study, clean-room implemented.
No proprietary shader/effect files were extracted or claimed — registry in
`game/js/liquid-gamefx.js` (`GAME_FX_SOURCES`, `filesPulled:false` for all).

| Game | Technique wired | Held status |
|---|---|---|
| WWE 2K26 | wound/blood decal accumulation, wetness roughness drop, drip streaks down body, drying over match (`DecalAtlas`, `liquidStage`) | owner copy; extraction is BANNON lane |
| Mortal Kombat | impact burst → fighter/ground decals + pooling (`DecalAtlas.splat`, `Pool`) | reference |
| Tekken 7/8 | gradual escalation as fight builds, aura shell separate from liquid, wet specular | T7 data held; `aura-shell.js` already wired, Rin aura owner-locked |
| Nioh | persistent spreading ooze pools (`Pool`, volume-conserving heightfield) | reference, 0 data held (data-sweep lane C) |
| Resident Evil | viscous gore strands, coiling, wet clearcoat (`DripStrand`) | reference |
| Devil May Cry | stretchy strands/orbs, late breakup (Tate's-law detachment) | reference |

## What is actually implemented + tested
- `liquidStage`: fresh glossy → drying → dried matte (blood 90 s, ooze 600 s).
- `DecalAtlas`: splats + gravity streaks darken albedo, wetness drops
  roughness up to 88% (wet gloss), coverage measured.
- `Pool`: heightfield spreading, volume conserved (<5% in test), radius grows.
- `DripStrand`: drip grows/stretches, detaches when weight beats surface-
  tension neck force 2πRσ (Tate's law), 72% volume drops, rest recoils.
- SSFR upgrade shaders: curvature-flow depth smoothing (Green 2010,
  narrow-range), Beer-Lambert thickness absorption, refraction offset,
  GGX + clearcoat + Fresnel.
- `makeFighterLiquid('retsu'|'rin')`: Retsu sites chest-mouth/core/pauldrons/
  forearms, Rin mouth/chin/hands; escalation = 0.6·fight + 0.4·damage scales
  drip rate; detached drops feed SPH sim + pool + decal streaks.
- Tests: `test/liquid-gamefx.test.mjs` PASS (provenance, drying, decal wet,
  pool conservation, strand detachment, Retsu/Rin escalation over 600 ticks).
- Proof: `docs/proof/liquid-gamefx-proof.png` — CPU SSFR splat render of
  strand/droplet/pool shapes + blood decal panel. **Not in-engine.**

## Honest denominators / owed
- Techniques wired 6/6 games, systems 5/5 (stage/decal/pool/strand/SSFR),
  fighter emitters 2/2 (Retsu, Rin).
- Proprietary game files pulled 0/6 — by design/legal; if owner wants actual
  WWE 2K26 blood textures from his install, that routes through BANNON
  extraction lane with provenance, then swaps into `DecalAtlas` textures.
- In-engine capture 0/1, WebGPU compile 0/1, hero FLIP bake 0/1 (liquid-hq
  PR #2054 stack). Quality jump remains bake + in-engine SSFR at full res.

— Muse Cape
