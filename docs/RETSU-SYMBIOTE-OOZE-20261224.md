# Retsu symbiote ooze rivulets — 2026-12-24
Owner fix: eye flames get no ooze beads; too many beads was visually
overwhelming; more dripping goo, less bead-like, realistic liquid
surface-tension strands/film/rivulets, not discrete beads.

## Working Retsu (measured)
Whole topology scanned 2,572,455 verts, 90,000-pt skin shell. Eye
flames measured from texture (purple B>R>G, head band): 23,865 verts,
exclusion radius 0.045 m — eye-flame spawns 0, contacts 0. Spawns
358 (v1: 4,322), alive final 165 (v1: 4,043) = ~92% fewer beads.
Each site carries more flow: connected rivulet trails, film sheen
along strand, thick drops (209 detached) with surface-tension neck
strands thinning to breakup. No discrete bead highlights. Thin
coating kept (0.6–2.2 mm), not baked. Proof
docs/proof/retsu-rivulets.mp4 (software render, not in-engine).

## Source denominator (exact, no proprietary claim)
Proprietary/community game files held: **0/7**. Clean-room technique
wired from held Western Heart material: **5/7**. Reference-only: **2/7**.

| Source | Files held | What was used (provenance) |
|---|---|---|
| Spider-Man 2 Venom | 0 | Reference only: tendril strands, wet-obsidian material, not constant drip (Insomniac art direction interviews) |
| Prototype | 0 | Reference only: biomass tendril coating over body |
| Devil May Cry | 0 proprietary; held clean-room `liquid-gamefx.js` | Stretchy strands, late breakup / Tate detachment -> neck radius |
| Resident Evil | 0 proprietary; held clean-room `liquid-gamefx.js` | Viscous gore strands, wet clearcoat, coiling drips |
| Mortal Kombat | 0 proprietary; held clean-room `liquid-gamefx.js` | Burst -> decals/pooling (pool feed, not beads) |
| Tekken | frame/aura data held; liquid files 0 | Gradual escalation tiers, aura shell separation |
| Nioh | 0 data held; held clean-room preset | Persistent spreading ooze pools, volume-conserving |

Actual held material mixed in: owner Tripo Retsu model, Western Heart
ooze-system/liquid-gamefx/liquid-hq clean-room code and presets.
Nothing proprietary extracted or claimed.
— Muse Cape
