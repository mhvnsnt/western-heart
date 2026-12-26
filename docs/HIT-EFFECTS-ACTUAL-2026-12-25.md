# Western Heart — Actual Hit Effects Audit (2026-12-25)

Owner correction: the Dec 25 selectable panel showed hand-tooled procedural
flat effects that are NOT what happens in a match. That panel/registry is
**UNUSED_DO_NOT_USE**. This audit evaluates only effects already in the game
files: used on contact, and unused in the files. No new effects made.

Source tree audited: `wh-rigall-dec23/repo` (main lineage, game/js + game/assets/fx).

## What actually fires on contact in a match

### 1. Tekken spark stack — `game/js/hitfx.js` (HitFX) — USED, primary
Called directly from `game/js/game.js` `_resolveCombat` / throw resolution.
Canvas textures (spark star-burst, debris dot, shockwave ring), pooled sprites.
7 named types, exact STYLE table:

| type | color | spark | debris | ring | flash | life | fired when |
|---|---|---|---|---|---|---|---|
| hit | 0xffd76a gold | 1.00 | 10 | no | 0 | 0.26s | normal landed hit |
| heavy | 0xffbe3c | 1.35 | 14 | yes | 0.10 | 0.32s | knock >= 4 |
| counter | 0xff4a1e red-orange | 1.60 | 18 | yes | 0.22 | 0.36s | counter hit |
| block | 0x9fd8ff pale blue | 0.65 | 6 | no | 0 | 0.20s | blocked |
| grab | 0xfff2c8 | 1.20 | 12 | no | 0.06 | 0.30s | grab/throw (throw path overrides color = attacker trim) |
| ko | 0xffe9a8 | 2.10 | 24 | yes | 0.32 | 0.45s | KO (strike + throw) |
| surge | 0xffffff, overridden per character | 1.80 | 20 | yes | 0.28 | 0.40s | surge attack, color = attacker surge.color ?? trim |

Plus hitstop freeze (spark holds at dt=0), camera shake tiers, screen flash.

### Per-character specificity (Tobi vs Pantera, the owner's example)
- Normal/heavy/counter/block/KO: same gold/red/blue language for everyone.
- **Surge hits are character-colored**: `fxColor = attacker.char.surge.color ?? trim`.
  - TOBI: surge LONGLEAP SURGE color 0xffffff, accent/trim 0xff6a9a (pink)
  - PANTERA: surge PANTHER'S WRATH color 0x8b2bd8 (purple), accent 0xff2222, trim 0xcc0000
- **Throw/grab completion is character-colored**: color = attacker trim
  (Tobi pink 0xff6a9a, Pantera red 0xcc0000).
- Only 14 roster entries carry a `surge:` block in roster-full.js; the rest
  fall back to trim, then white. That is the honest per-character coverage.

### 2. Effekseer GPU effects — `game/js/fx/hit-effects.js` + `fx/particles.js` — WIRED, mostly NOT firing on normal hits
Real .efkefc files in `game/assets/fx/effekseer/`, loaded via EFX_ASSETS:
- ToonHit.efkefc (impact/heavy), Light.efkefc (heavy/ko/block core flash),
  Blow1.efkefc (KO blast, kick wind trail), Cure1.efkefc (Soul Urge aura).
- Layered in `integration.js` by patching `_spawnImpact` only.
- **Gap found:** normal hit/heavy/counter/block/ko/grab in game.js call
  `this.hitfx.spawn(...)` directly and bypass `_spawnImpact`, so the
  Effekseer layer does NOT fire on ordinary contact. It fires only on the
  three `_spawnImpact` paths: V-Shift evade (0x7df9ff), V-Skill parry
  (0x9fd8ff), armor absorb (0xbfd4ff) — plus Soul Urge cues
  (`fx/soulurge-fx.js`: light/toon-hit/blow/cure, blue 0x3aa8ff) and kick
  trails (`trailStart`, no caller found in game/js — unused).

### 3. three-nebula fallback — `game/js/hitfx-nebula.js` (WHHitFX) — WIRED fallback
Kinds impact/heavy/ko/block/dust/surge; fires only if Effekseer unavailable,
or dust/surge kinds. registerJSON designer presets: no JSON presets in files.

### 4. Other FX files
- `gpu-particles.js`: presets referenced by kumite-core as event-only.
- `femfx-adapter.js`: soft-body physics, not hit effects.
- `fx/cloth.js`, `fx/decals.js`, `fx/fluid.js`: not hit-contact effects.

## Unused in the files (held, never fired)
Effekseer effect files with zero references in game/js:
- Arrow1.efkefc, ToonWater.efkefc, 16/AlphaBlendTexture01.efkefc, 16/Curve01.efkefc
- ~90 texture/part files under effekseer/Texture + Parts (Flame01, Thunder1,
  Shock_wave*, burst02_red, magma, icicle2, aura*, etc.) — only the parts the
  4 loaded .efkefc reference are used; the rest are a held library.
- Kick wind trail (`trailStart/trailStop`): implemented, no caller.
- Nebula dust kind: no caller found.

## Selectable, the correct way (no new effects)
Selectable templates = the actual effects above, named as they exist:
Hit / Heavy / Counter / Block / Grab (trim-colored) / KO / Surge
(character-colored), plus Effekseer layers ToonHit / Light / Blow / Cure,
plus held-unused Arrow1 / ToonWater / AlphaBlendTexture01 / Curve01.
Per character: default = their surge/trim colors; swapping selects among
these existing effects only. Registry: hit-effects-actual-registry.json.

## Fix owed (next wave, owner eye first)
Route normal-contact spawns through the Effekseer layer too (or call
S.hits.spawn alongside hitfx.spawn in game.js) so ToonHit/Light/Blow
actually happen in matches like the files intend; wire kick trails;
per-character surge color for roster entries missing surge blocks.

— Muse Fringe

## Correction landed (supersedes PR #2162)
PR #2162 procedural selectable templates + registry: **UNUSED_DO_NOT_USE**
(owner rejected Dec 25). This change instead:
- `game/js/hit-effects-actual.js` — selectable = only actual effects above;
  per-character selection persisted `wh_hit_effects_actual_v1`
  (effekseerLayer actual/toon-hit/light/blow/cure/none, kickTrail blow/none);
  defaults = character surge/trim colors. Held-unused .efkefc listed, not selectable.
- `game/data/customization/hit-effects-registry.json` — actual registry,
  procedural registry marked UNUSED_DO_NOT_USE.
- `game/js/integration.js` — wraps HitFX.spawn so normal contact
  (hit/heavy/counter/block/grab/ko/surge) layers the existing Effekseer
  WHHitEffects kind alongside the spark stack (was bypassed); _spawnImpact
  no longer double-spawns it. Kick wind trail (Blow1 trailStart, previously
  no caller) wired on successful kick, foot/ankle bone anchor else root.
- `game/js/game.js` — contact spawns pass attacker charId (5 call sites) so
  per-character selection applies. No effect values changed; approved
  characters untouched.
- `test/hit-effects-actual.test.mjs` — registry/selection/persistence tests.

Honest unfinished: in-menu picker UI not built (no CUSTOMIZATION menu in
menus.js; creation suite is custom-fighter.js) — selection API + persistence
is the contract it binds to. Roster surge blocks: only 14 entries carry one,
rest fall back to trim/white. In-match visual proof owed (owner eye).
— Muse Fringe
