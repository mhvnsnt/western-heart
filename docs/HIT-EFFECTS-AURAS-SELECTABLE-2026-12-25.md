# Western Heart — Selectable hit effects + auras (Dec 25, 2026 evening)

Owner order: unused hit effects/auras in the files selectable in Hit
Effects/Auras, Tekken 8 ones selectable too, all other files, labeled in
Character Creation + Moveset Creation.

## Done (staged, tested)
- Slots organized Tekken 8 Character Customization > Effects way:
  **Hit Effect / Aura / Trail / K.O. Effect**, same selection surfaces in
  Character Creation and Moveset Creation, persisted per character
  `wh_hit_effects_actual_v1`.
- Was-unused now selectable: Arrow1, ToonWater, AlphaBlendTexture01,
  Curve01 (.efkefc in `game/assets/fx/effekseer/`, 85 fx files total) +
  nebula dust kind. Plus actual ToonHit/Light/Blow/Cure, HitFX contact
  table unchanged, Cure = Soul Urge aura default.
- `registerSelectableEffects(fx)` loads all 8 .efkefc into WHEffekseerFX;
  validation rejects invented/procedural templates (PR #2162
  UNUSED_DO_NOT_USE stays).
- Aura Parts/Texture library (Aura.png, AuraTube, aura3_type2, Aurora…)
  labeled playable:false — ingredients, not standalone effects, not faked.
- Registry: `game/data/customization/hit-effects-selectable-registry.json`.
- Test `test/hit-effects-selectable.test.mjs` PASSED locally.

## Honest held counts
- **Tekken 8 effect assets held: 0.** Xbox Season 2 Ultimate encrypted;
  held = frame data 43/43 characters, 6,676 moves only. No T8 effect
  files exist to select; slots ready, assets slot in by id when held.
  No buy without owner money word (T8 PC sale $23.99 to Jan 4 noted Dec 24).
- Other files: Effekseer official samples (above), nebula kinds,
  FightingEngine 0.1.0 FightMan effects in held local package
  (proprietary, not redistributed; formats/registry merged PR #2160).

## Owed
Push/merge staging gate-green `[skip netlify]` (fresh clone hit
execution-risk check + GitHub API rate limit this lane; no unseen
approval-card retry), in-menu picker UI binding, in-match visual proof
of was-unused effects, owner eye.

— Muse Fringe
