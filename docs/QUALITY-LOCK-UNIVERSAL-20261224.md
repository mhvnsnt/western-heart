# Western Heart — Universal Quality Lock, all 83 models (2026-12-24)

PARTIAL — runtime quality-lock 83/83; approved bake 1/83, verdict/broken/unverified bake owed below (see denominator + Honest owed). — Muse Cape

Owner: fix quality drop, top quality, no shortcuts, Tekken 8 quality, bake it in,
universally for all models so none drop quality again.

## Why quality dropped / how Tekken 8 keeps it
Proof raster decimated hero meshes for CPU speed (Rin 4,972,983 -> 32,180 tris
= 0.65%, Zui 1,992,010 -> 28,272 = 1.42%); source GLBs untouched. Tekken 8:
authored LOD chain, GPU realtime render, texture streaming/mips, fixed
frame/quality budgets — hero models stay high, background/effects scale first,
LOD switches by distance/screen size, never silent hero decimation.

## Lock (game/js/quality-lock.js, test PASS)
- Hero LOD0 = 100% source topology + source PBR textures, always.
- Proof hero >= 50% source tris or full GPU/in-engine render; below = gate FAIL.
  The rejected decimated proof FAILs this gate (asserted in test).
- Texture hero floor 2048px, anisotropy >= 8, no silent downscale.
- Point-splat / card image / silent decimation banned. LOD by distance only.
- Background scales before hero. Floors change only on owner instruction.

## Denominator 83/83 (Madelyn test rig excluded)
- Quality-lock runtime: **83/83**
- Approved bake package (LOD chain + quality manifest/hash gate baked in): **1/83 Rin**
  (approved combined+aura+idle; hand-bake candidate verdict still owed, base preserved)
- Verdict then bake: **2/83** Retsu, Kai (owner Tripo, retarget/ooze verdict owed)
- Broken fix-first, NO bake: **31/83** — zen, demonio, phantom, diablo, skull,
  kinpo, waterfall, burger, scimitar, dio, michiko, star, thor, slice, docfrank,
  charger, dorowani, chatur, pond, ryusan, tobi, megami, menajerii, kronos,
  deathfang, koreshi, rave, vainabel, chordz, gashadokuro, aotsuki
- Unverified audit+verdict then bake: **49/83** (incl. Zui — runtime lock now,
  model bake after owner verdict; pinky weight fix owed)
- Model URL unresolved in parse: 27/83 (named in data file)

Bake rule preserved (owner 2026-12-24): only bake into fully approved/fixed
models. Runtime ooze/aura/liquid/particles attachable, never baked, all 83.
Full table: game/data/quality-lock-universal.json. Test:
game/tests/quality-lock-universal.test.mjs PASS locally.

## Honest owed
Source-quality Rin/Zui re-render + in-engine capture (sibling lane), GLB
parse/source-tris audit for 49 unverified + 31 broken, LOD1/LOD2 authored
meshes per approved model, CI green merge. No model claimed Tekken-8-fidelity
until source audit + in-engine proof per fighter.

— Muse Cape
