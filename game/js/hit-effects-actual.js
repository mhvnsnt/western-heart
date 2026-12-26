/* WESTERN HEART — Actual hit effects, selectable (Dec 25, 2026 correction).
   Owner rejected PR #2162 procedural templates: hand-tooled flat effects
   NOT in a match. That registry is UNUSED_DO_NOT_USE. Selectable here =
   ONLY effects already in the game files:
     - HitFX contact types (game/js/hitfx.js STYLE): hit/heavy/counter/
       block/grab/ko/surge, surge+grab character-colored.
     - Effekseer layer (game/js/fx/hit-effects.js): toon-hit/light/blow/
       cure (.efkefc files already loaded), kick wind trail (blow).
   Dec 25 evening owner order: unused hit effects/auras in the files are
   now selectable too (Arrow1/ToonWater/AlphaBlendTexture01/Curve01 +
   nebula dust), labeled in Character Creation + Moveset Creation slots
   organized the Tekken 8 Character Customization way (Hit Effect / Aura /
   Trail / K.O. Effect). Tekken 8 effect assets held = 0 (Xbox encrypted,
   frame data only) — no T8 effect files exist to select yet; when held
   they slot in by id. No new/procedural effects. Node-safe.
   — Muse Fringe */
export const PROCEDURAL_REGISTRY_STATUS = 'UNUSED_DO_NOT_USE';
export const CONTACT_TYPES = {
  hit:     { color: 0xffd76a, spark: 1.00, debris: 10, ring: false, flash: 0.00, life: 0.26, effekseerKind: 'impact', when: 'normal landed hit' },
  heavy:   { color: 0xffbe3c, spark: 1.35, debris: 14, ring: true,  flash: 0.10, life: 0.32, effekseerKind: 'heavy',  when: 'knock >= 4' },
  counter: { color: 0xff4a1e, spark: 1.60, debris: 18, ring: true,  flash: 0.22, life: 0.36, effekseerKind: 'heavy',  when: 'counter hit' },
  block:   { color: 0x9fd8ff, spark: 0.65, debris: 6,  ring: false, flash: 0.00, life: 0.20, effekseerKind: 'block',  when: 'blocked' },
  grab:    { color: 0xfff2c8, spark: 1.20, debris: 12, ring: false, flash: 0.06, life: 0.30, effekseerKind: 'heavy',  when: 'grab/throw, color = attacker trim', characterColored: 'trim' },
  ko:      { color: 0xffe9a8, spark: 2.10, debris: 24, ring: true,  flash: 0.32, life: 0.45, effekseerKind: 'ko',     when: 'KO' },
  surge:   { color: 0xffffff, spark: 1.80, debris: 20, ring: true,  flash: 0.28, life: 0.40, effekseerKind: 'heavy',  when: 'surge attack, color = surge.color ?? trim', characterColored: 'surge' },
};
export const EFFEKSEER_LAYERS = {
  'toon-hit': { file: 'game/assets/fx/effekseer/ToonHit.efkefc', role: 'impact/heavy burst' },
  light:      { file: 'game/assets/fx/effekseer/Light.efkefc',   role: 'heavy/ko/block core flash' },
  blow:       { file: 'game/assets/fx/effekseer/Blow1.efkefc',   role: 'KO blast, kick wind trail' },
  cure:       { file: 'game/assets/fx/effekseer/Cure1.efkefc',   role: 'Soul Urge aura' },
  // Held-unused in files until Dec 25 evening — now selectable (owner order).
  arrow1:     { file: 'game/assets/fx/effekseer/Arrow1.efkefc',  role: 'arrow streak (was unused)', wasUnused: true },
  'toon-water': { file: 'game/assets/fx/effekseer/ToonWater.efkefc', role: 'water burst/aura (was unused)', wasUnused: true },
  'alpha-blend-texture01': { file: 'game/assets/fx/effekseer/16/AlphaBlendTexture01.efkefc', role: 'alpha-blend texture effect (was unused)', wasUnused: true },
  curve01:    { file: 'game/assets/fx/effekseer/16/Curve01.efkefc', role: 'curve trail (was unused)', wasUnused: true },
  none:       { file: null, role: 'Effekseer layer off, HitFX spark stack only' },
};
/** Superseded Dec 25 afternoon state; these are selectable now. */
export const HELD_UNUSED_NOT_SELECTABLE = [];
export const NOW_SELECTABLE_WAS_UNUSED = [
  'game/assets/fx/effekseer/Arrow1.efkefc',
  'game/assets/fx/effekseer/ToonWater.efkefc',
  'game/assets/fx/effekseer/16/AlphaBlendTexture01.efkefc',
  'game/assets/fx/effekseer/16/Curve01.efkefc',
  'nebula dust kind (hitfx-nebula.js, was no caller)',
];
/** Aura library parts/textures held in files (85 fx files total). Parts are
    ingredients of .efkefc effects, not standalone playable effects —
    labeled in creation, playable:false, never faked as spawnable. */
export const AURA_LIBRARY_PARTS = [
  'Parts/Aura.png', 'Parts/Aura_2.png', 'Parts/AuraTube.efkmat',
  'Parts/AuraTubeModel.efkmodel', 'Texture/aura3_type2.png',
  'Texture/Aurora.png', 'Texture/AuroraRing.png', 'Texture/Aurora_B.png',
].map((f) => ({ file: `game/assets/fx/effekseer/${f}`, playable: false,
  role: 'aura part/texture library (ingredient, not standalone effect)' }));
/** Creation slots, Tekken 8 Character Customization organization.
    Same slots surface in Character Creation and Moveset Creation.
    Tekken 8 source effect assets held = 0; entries = actual WH files. */
export const CREATION_SLOTS = {
  hitEffect: { label: 'Hit Effect', tekken8Slot: 'Character Customization > Effects > Hit Effect',
    options: ['actual', 'toon-hit', 'light', 'blow', 'cure', 'arrow1', 'toon-water', 'alpha-blend-texture01', 'curve01', 'nebula-dust', 'none'] },
  aura: { label: 'Aura', tekken8Slot: 'Character Customization > Effects > Aura',
    options: ['cure', 'light', 'toon-hit', 'blow', 'arrow1', 'toon-water', 'alpha-blend-texture01', 'curve01', 'nebula-dust', 'none'] },
  trail: { label: 'Trail', tekken8Slot: 'Character Customization > Effects > Trail',
    options: ['blow', 'arrow1', 'curve01', 'toon-water', 'none'] },
  koEffect: { label: 'K.O. Effect', tekken8Slot: 'Character Customization > Effects > K.O. Effect',
    options: ['actual', 'blow', 'light', 'toon-hit', 'arrow1', 'toon-water', 'curve01', 'none'] },
};
export const TEKKEN8_EFFECT_ASSETS_HELD = 0; // Xbox encrypted; frame data only
export const LS_KEY = 'wh_hit_effects_actual_v1';
/** Default selection for a character: their own surge/trim colors. */
export function defaultSelection(char = {}) {
  return {
    contact: 'actual', // HitFX STYLE table as-is; no template swap exists in files
    effekseerLayer: 'actual', // WHHitEffects kind mapping (toon-hit/light/blow)
    kickTrail: 'blow',
    surgeColor: char.surge?.color ?? char.colors?.trim ?? 0xffffff,
    trimColor: char.colors?.trim ?? 0xffffff,
  };
}
function slotPick(sel, slot, fallback) {
  const v = sel[slot] ?? fallback;
  if (!CREATION_SLOTS[slot].options.includes(v))
    throw new Error(`unknown ${CREATION_SLOTS[slot].label}: ${v} (only effects already in files)`);
  return v;
}
export function validateSelection(sel = {}) {
  // hitEffect (creation slot) wins over legacy effekseerLayer when both set:
  // selectionFor() returns both, and a picker hitEffect change must not be
  // silently overridden by the stale layer (lane 2 regression, Dec 26).
  const layer = sel.hitEffect ?? sel.effekseerLayer ?? 'actual';
  if (layer !== 'actual' && layer !== 'nebula-dust' && !(layer in EFFEKSEER_LAYERS))
    throw new Error(`unknown Effekseer layer: ${layer}`);
  const hitEffect = slotPick({ hitEffect: layer }, 'hitEffect', 'actual');
  const aura = slotPick(sel, 'aura', 'cure'); // Soul Urge Cure1 default, as in files
  const trail = slotPick({ trail: sel.trail ?? sel.kickTrail }, 'trail', 'blow');
  const koEffect = slotPick(sel, 'koEffect', 'actual');
  return { contact: 'actual', effekseerLayer: layer, hitEffect, aura,
    trail, kickTrail: trail, koEffect };
}
/** Load every selectable .efkefc (incl. was-unused) into WHEffekseerFX.
    Call once after WHHitEffects.init; one missing file must not kill set. */
export async function registerSelectableEffects(fx) {
  const loaded = [], failed = [];
  if (!fx || !fx.ready || typeof fx.loadEffect !== 'function') return { loaded, failed };
  for (const [name, e] of Object.entries(EFFEKSEER_LAYERS)) {
    if (!e.file) continue;
    const base = e.file.split('effekseer/')[1];
    try { await fx.loadEffect(name, fx.assetUrl(base)); loaded.push(name); }
    catch { failed.push(name); }
  }
  return { loaded, failed };
}
export function loadSelections(storage) {
  try { return JSON.parse((storage || globalThis.localStorage)?.getItem(LS_KEY) || '{}'); }
  catch { return {}; }
}
export function saveSelection(charId, sel, storage) {
  if (!charId) throw new Error('charId required');
  const all = loadSelections(storage);
  all[charId] = validateSelection(sel);
  (storage || globalThis.localStorage)?.setItem(LS_KEY, JSON.stringify(all));
  return all[charId];
}
export function selectionFor(charId, storage) {
  return validateSelection(loadSelections(storage)[charId] || {});
}
/** Resolve one contact: HitFX type/color + Effekseer kind to layer on top. */
export function resolveContact(type, { char = {}, color, scale = 1, selection } = {}) {
  const st = CONTACT_TYPES[type] || CONTACT_TYPES.hit;
  const sel = validateSelection(selection || {});
  const resolvedColor = color ?? (st.characterColored === 'surge'
    ? (char.surge?.color ?? char.colors?.trim ?? st.color)
    : st.characterColored === 'trim' ? (char.colors?.trim ?? st.color) : st.color);
  return {
    type: CONTACT_TYPES[type] ? type : 'hit',
    color: resolvedColor, scale,
    effekseerKind: sel.effekseerLayer === 'none' ? null : st.effekseerKind,
    effekseerLayer: sel.effekseerLayer,
    hitEffect: sel.hitEffect, aura: sel.aura, trail: sel.trail,
    koEffect: type === 'ko' ? sel.koEffect : null,
  };
}
