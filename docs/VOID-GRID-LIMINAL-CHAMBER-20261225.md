# Void Grid / Liminal Chamber — owner rename 2026-12-25

Owner: the grey void + grid floor in the Opening Fight Scene video is renamed
**Void Grid** — practice arena. The actual **Liminal Chamber** (hyperbolic
time chamber feel) keeps that name and is modeled after the Hyperbolic Time
Chamber.

## Rename
- Opening data `arena:'liminal'` → `arena:'void-grid'` (`RIN_ZUI_OPENING`).
- `game/js/arenas-void-grid-liminal.js`: VOID GRID (practice) +
  LIMINAL CHAMBER (Rin story fights 1–3, door round states, ground circle kept).
- Gate test asserts Opening arena is `void-grid`, never the grid placeholder
  labelled liminal again.

## Hyperbolic Time Chamber pull — denominator honest
- Most recent game: **Dragon Ball: Sparking! ZERO** (2024); Hyperbolic Time
  Chamber is a native battle stage there.
- Extracted/decoded stage bytes held: **0**. No readable owned PC install;
  community stage-mod paks (GameBanana BT3 Remastered / Juju H.V.P separate
  map, Nexus) are registered routes, not pulled into repo — no proprietary
  bytes claimed or faked.
- Clean pull candidate: Sketchfab CC-BY "Hyperbolic Time Chamber (Dragon
  Ball Z)" by Daisie, 1,501,221 faces / 751,607 verts; download API returns
  401 unauthenticated, so model file owed via Sketchfab sign-in (credit Daisie).
- Existing builder: `rin-arenas.js` liminal builder on
  `rin-arenas-v2-tekken8-20261224` (white void, door, marble/mosaic PBR);
  hyperbolic entrance building + hourglass dressing lands with the model pull.

## Owed
Sketchfab sign-in model pull (or readable Sparking! ZERO PC install extract),
in-engine capture both arenas, CI green merge.

— Muse Cape
