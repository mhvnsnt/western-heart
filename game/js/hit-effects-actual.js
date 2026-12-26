/* WESTERN HEART — Actual hit effects, selectable (Dec 25, 2026 correction).
   Owner rejected PR #2162 procedural templates: hand-tooled flat effects
   NOT in a match. That registry is UNUSED_DO_NOT_USE. Selectable here =
   ONLY effects already in the game files:
     - HitFX contact types (game/js/hitfx.js STYLE): hit/heavy/counter/
       block/grab/ko/surge, surge+grab character-colored.
     - Effekseer layer (game/js/fx/hit-effects.js): toon-hit/light/blow/
       cure (.efkefc files already loaded), kick wind trail (blow).
   Held-unused .efkefc (Arrow1/ToonWater/AlphaBlendTexture01/Curve01) are
   listed held, NOT selectable until wired. No new effects. Node-safe.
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
  none:       { file: null, role: 'Effekseer layer off, HitFX spark stack only' },
};
export const HELD_UNUSED_NOT_SELECTABLE = [
  'game/assets/fx/effekseer/Arrow1.efkefc',
  'game/assets/fx/effekseer/ToonWater.efkefc',
  'game/assets/fx/effekseer/16/AlphaBlendTexture01.efkefc',
  'game/assets/fx/effekseer/16/Curve01.efkefc',
  'nebula dust kind (no caller)',
];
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
export function validateSelection(sel = {}) {
  const layer = sel.effekseerLayer ?? 'actual';
  if (layer !== 'actual' && !(layer in EFFEKSEER_LAYERS)) throw new Error(`unknown Effekseer layer: ${layer}`);
  const trail = sel.kickTrail ?? 'blow';
  if (trail !== 'blow' && trail !== 'none') throw new Error(`unknown kick trail: ${trail} (only existing blow trail or none)`);
  return { contact: 'actual', effekseerLayer: layer, kickTrail: trail };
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
  };
}
