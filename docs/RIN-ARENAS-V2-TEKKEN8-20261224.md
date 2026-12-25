# Arenas v2 — Tekken 8 method, ground circles removed (2026-12-24)

Owner: procedural flat 2D draft concepts only; remove ground circle ALL
arenas except liminal + underwater (liked there); pull Tekken 8 arena
building code/files/methods; rebuild to Tekken 8 level real assets/PBR/
lighting, not hand-tooled procedural flat shapes. Upgrade ALL
broken/procedural/flat arenas; audit denominator 49 stages.

## Why the circle was everywhere
Arena edge marker torus r=8.9 (wallDistance) copy-pasted into generic
builders (T3 retro, No Mercy, Urban Reign), shrine trim, Par-Fang ring,
Halloween sigil, and every Rin arena — a centre/wall tell Tekken does
not use. Removed all of those. Kept ONLY liminal chamber + Sunken
Atlantis (owner). Remaining torus in stages.js: SunRa totem halo +
shockwave effect (aerial, not ground circles).

## How Tekken 8 builds arenas (pulled method)
UE5 at locked 60fps — director Ikeda/producer Murray confirmed NO
Nanite/Lumen (Digital Foundry preview); quality = high-detail geometry
+ smart texture work, fine detail chiselled via geometry/textures,
pre-baked ambient + dynamic key/rim, destructible walls/floors and
stage state that devolves across rounds, dense backdrop dressing,
wet/reflective floors, post grade. No proprietary T8 files held
(T8 meshes/clips/arenas 0 held — encrypted install), so method is
clean-room applied with real assets below; denominator named.

## Real assets pulled
Poly Haven CC0 PBR sets (diffuse+normal+roughness, 1K/512) in
`game/assets/stages/pbr/`: coral_stone_wall, bark_brown_01,
brown_planks_03, volcanic_rock_tiles, marble_01, forest_floor,
rock_face_03, coast_sand_01, burned_ground_01, marble_mosaic_tiles
(10 sets, 30 maps, ~9MB). Census: Rin arenas procedural -> real-pbr.

## Rebuild (rin-arenas.js v2)
Noise-displaced geometry everywhere (icosahedron rocks/canopy/coral/
spires, lathe fluted columns/barrels/trunk, cloth-segment sails waved
per-vertex, displaced sea/river/lava, displaced mountain), instanced
dressing (coral, ferns, lava rocks, soul fruit), PBR fight floors +
terrain that rises beyond the fight area, clearcoat candy/jellies,
animated fish/jellyfish/rain/embers/bubbles, pirate day->storm->kraken
round evolution, Central Mountain Nameplates/throne (no seal circle).

## Audit — 49 pre-Rin stages + 7 Rin = 56 public
| class | count | stages |
|---|---|---|
| real-pano (Eastern Mind) | 8 | shrine, tong-nou, tree-of-life, plains-of-chi-u, octagonal-shrine, helix-palace, palace-of-dreaming, phantom-marketplace |
| real-GLB | 2+1+17 | cape-jones-arena, halloween-beach, sunra, 17 No Mercy (11 ring crowd) |
| real-obj-atlas | 15+6 | 15 Tekken 3 retro, 6 Urban Reign |
| real-pbr (this lane) | 7 | rin liminal/atlantis/amazon/pirate/jellybean/inferno/central |
| procedural remaining | 0 | — |
Ground circles removed: shrine, Par-Fang, Halloween sigil, T3/NM/UR
generic edge (covers 38 stages), Rin amazon/pirate/jellybean/inferno/
central/tree-of-life. Kept: liminal, atlantis only.
Flat/procedural upgrade owed honestly: 8 pano stages are 580px 2D
backdrop cylinders (real art, flat presentation) — next upgrade is
PBR set dressing in front of panos; T3/UR/NM are real decoded geometry
with era textures (not flat, not T8 fidelity). No stage is claimed
Tekken 8 fidelity; method + PBR + density applied, in-engine capture
and owner eye verdict owed. Proof renders are labelled software
composites using the actual PBR textures, not in-engine capture.

— Muse Cape
