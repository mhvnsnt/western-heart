# Burger Kusaregedo decoded-data completion (2026-12-23)

Stacked on #2046 (`burger-yokai-bob-20261223`). Kusaregedo clips were
0 held; now real decoded Samurai Shodown data is pulled, converted and
wired per form. No donor substitution.

## Sources pulled (attempted, exact)
- **H's Kusaregedo MUGEN build** (Samurai Shodown V sprites/animation,
  community-decoded) via `DocDamage/MUGENX` `chars/samsho/kusaregedo/`:
  `kusaregedo.sff` (819 sprites, 243 groups, sha256 `4d2705a5…`),
  `kusaregedo.air` (361 actions, 1,757 frames, 907 Clsn lines,
  sha256 `1eb5197d…`), `.cmd`/`.cns` (command names = special-move ID).
- **SSVI frame data**: DreamCancel wiki `Samurai_Shodown_VI/Kusaregedo`,
  "Frame Data - Provided by Tekitogate" (startup/on-hit/on-block for
  22 normals + prose: Heretic Brand connects f3, Hunt/Dinner f1).
- Also checked: MugenGuild MM collection + OHMSBY build (listings only,
  no direct files), AK1 AI patches (for H's build), archive.org
  (match videos only), GitHub code search (found MUGENX + PalMod
  palette offsets). No sprite-sheet site had a Kusaregedo sheet.

## Conversion (`tools/anim/kusaregedo_convert.py`)
- 28 mapped actions packed: **198 real Kusaregedo sprites** →
  `game/assets/anim/kusaregedo/kusaregedo-sheet.png` (2048×4938,
  index-0 transparency) + `kusaregedo.json` (per-frame sheet rect,
  axis, ticks, Clsn1/Clsn2 boxes converted px→WH metres @80px/m).
- Move timing: startup = SSVI frames/60 (exact), active = MUGEN
  Clsn1 tick span, recovery = MUGEN action total − startup − active
  (total capped 90f for cinematic/projectile actions). Form tempo:
  Speed Demon ×0.8, The Mouth ×1.1, Demon ×1.0 on startup/recovery.
- `hitbox_m` = Clsn1 union per action where the source has one.
- Runtime `game/js/kusaregedo-sprite.js`: THREE billboard overlay,
  action ticks warped onto move startup+active+recovery; hooked in
  `fighter.js` update for `sprite_anim` moves only.

## Denominators (before → after)
| kit | rows | Yokai rows | sprite-wired | WH-canon procedural |
|---|---|---|---|---|
| burger | 486 → 486 | 0 | 0 | 0 |
| burger-speed-demon | 488 → 493 | 15 → 20 | 17/20 | 3 |
| burger-the-mouth | 491 → 494 | 17 → 20 | 16/20 | 4 |
| burger-demon | 506 → 514 | 34 → 42 | 33/42 | 9 |

Added SSVI normals that were missing (all slotted on free chords,
zero existing slots changed): n5B Chest Stab, jA Bone Jab, jC
Plunging Stab (all forms); Hyper Slash + EX dash normals 66A/66B/
66C/66D (Demon; 66A/66D also Speed Demon). Dash normals reuse their
base normal's Kusaregedo action (SSVI: 66A = running n5A, etc.).

## Honest gaps
- WH-canon form moves (Mega Chomp, Head Slam, Topple, Rapid Bites,
  Demon Dash, Feral Rend, Hungry Eyes, INFINITE HUNGER, Gaki's Feast,
  Maw of Hunger) + Toy Transformation (SSVI doll sprite not in H's
  SSV build): **no Kusaregedo source exists** — left procedural,
  flagged `anim_source: wh-canon-procedural`, never donor-labelled.
- Heretic Dinner is SSVI-only; shares Heretic Brand grab action,
  labelled in-row.
- Specials (Evil Spirit/Gastrorrhea/Flesh Raiser/Doro Nage/Flying
  Head) have no Clsn1 in source (helper/projectile boxes) — sprite +
  timing wired, `hitbox_m` absent rather than invented. Same for
  n2C (act445) and 6D backflip (act510).
- 2D/3D share the tongue action (460) in the source build.
- In-engine proof: sprite strips + animated GIF rendered from the
  packed sheet (proof paths in PR); live in-game capture still owed
  (needs browser lane), runtime hook is unit-tested only.
- Tests: `burger-kusaregedo.test.mjs` 5/5, updated
  `burger-yokai-bob.test.mjs` denominators, 10/10 combined locally.

— Muse Cape
