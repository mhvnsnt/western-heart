# Hit Effects + Tekken 8 / WWE 2K Customization — Dec 25, 2026

Owner order Dec 25 12:05 CST: hit effects on contact selectable/swappable
named templates in Character Customization like Tekken, every character,
saved labeled/organized in repo merged main; pull Tekken 8 customization
organization + WWE 2K character customization/creation systems/mechanics/
menus, merge into existing Western Heart creation suite.

## Landed this lane
- `game/data/customization/hit-effects-registry.json` — 23 named templates
  organized by Tekken 8 slots: Hit Effect (Default, Red/Blue/Purple
  Cyclone, Crimson/Original/Violet Lightning, Flames Red/Black, Comic,
  Coins, Chaos, Hyper Shell, None), K.O. Effect, Aura, Effect, Trail.
- `game/js/hit-effects-customization.js` — selectable per character +
  attire, persists `wh_hit_effects_v1`, resolves contact style
  (hit/heavy/counter/block/grab/ko/surge) from the selected template so
  swapping recolors/resizes every contact effect for that fighter.
- `game/data/customization/creation-taxonomy-tekken8-wwe2k.json` — merged
  menu taxonomy: Tekken 8 Character Customization (attire/hair/face/
  illustration panel/effects) + WWE 2K Creation Suite (Create-A-Superstar/
  Moveset/Entrance/Arena/Championship/Show/Image, Community Creations) +
  Avatar/UI/BGM. Existing WH suite (custom-fighter.js,
  customization-consumer.js, creation-tool-map.js, menus CUSTOMIZATION)
  slots under these paths; hitEffect also appears under Create-A-Moveset.
- `test/hit-effects-customization.test.mjs` — per-character isolation,
  slot validation, contact scaling.

## Honest held
Tekken 8 / WWE 2K26 source meshes/clips/effect assets/code held 0 — Xbox
copies encrypted, no readable PC copy, no purchase without money word
(SF6 $19.99 / T8 $23.99 sale noted Dec 24). Templates here are Western
Heart's own, organized/named the Tekken 8 way; source effect assets slot
in by template id when a readable copy is held. In-menu picker UI +
in-fight spawn wiring through resolveHitEffectStyle is the next wave;
registry/selection/resolution are the contract it binds to.

— Muse Fringe
