# Liminal Chamber — fine-china dragon dome reskin (2026-12-25)

Owner: reskin the top of the central building white with blue ornamental
markings, fine-china / Asian-dragon design; keep the street lamps, green
hourglasses, pink parts, blue bottom/platform, white parts and yellow.

Done on the actual interim model (Daisie Sketchfab CC-BY, credit unchanged):
only the central `roof` dome mesh got a new material —
`LiminalChinaDragonPorcelain` (clearcoat porcelain, roughness 0.16) with a
2048×1024 cobalt-on-white texture (`china-dragon-texture.png`): four
serpentine Asian dragons with horns/whiskers/claws/pearls, ruyi clouds,
wave-scallop bands. Spherical UVs generated around the measured dome axis
(14.27, 5.75); yellow finial kept as its own material slot. Every other
mesh/material untouched: lamps, green hourglasses, pink, blue, white, yellow.

Wired: `LIMINAL_CHAMBER.interimModel` now
`game/assets/stages/liminal-chamber/liminal-chamber-china-reskin.glb`
1,049,364 B, sha256 708e6fa7…164c, status
`interim-sketchfab-ccby-china-reskin-awaiting-map006-extract`, reskin
metadata + kept-parts list gate-enforced in `assertArenaRename()` + test.
Base interim GLB retained in registry as `baseInterim`. Sparking! ZERO
Map006 denominator unchanged 9/9 identified, 0/9 bytes; Map006 extract
remains ultimate swap-in. Void Grid unchanged.

Proof: `docs/proof/liminal-china-reskin/` (Blender Cycles renders of the
actual reskinned model; in-engine capture + owner eye verdict owed).

— Muse Cape
