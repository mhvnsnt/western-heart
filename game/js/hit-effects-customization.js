/* Western Heart — selectable hit effects (Tekken 8 customization way)
   Owner 2026-12-25: hit effects on contact selectable/swappable named
   templates in Character Customization, every character; merged with
   WWE 2K creation suite taxonomy. Registry:
   game/data/customization/hit-effects-registry.json (mirrored below so
   the fight path never waits on fetch). Selection persists per
   character id (+ attire) in localStorage wh_hit_effects_v1.
   Honest held: T8/2K source effect assets 0; these are WH templates
   organized by T8 slot names, source assets slot in by id later. */
export const HIT_EFFECT_TEMPLATES = Object.freeze([
  { id:'default', name:'Default', slot:'hitEffect', style:{color:0xffd76a,spark:1.00,debris:10,ring:false,flash:0.00,life:0.26} },
  { id:'cyclone-red', name:'Red Cyclone', slot:'hitEffect', style:{color:0xff2a1e,spark:1.30,debris:16,ring:true,flash:0.12,life:0.32} },
  { id:'cyclone-blue', name:'Blue Cyclone', slot:'hitEffect', style:{color:0x2a7bff,spark:1.30,debris:16,ring:true,flash:0.12,life:0.32} },
  { id:'cyclone-purple', name:'Purple Cyclone', slot:'hitEffect', style:{color:0x9b30ff,spark:1.30,debris:16,ring:true,flash:0.12,life:0.32} },
  { id:'lightning-crimson', name:'Crimson Lightning', slot:'hitEffect', style:{color:0xff1744,spark:1.60,debris:20,ring:true,flash:0.22,life:0.36} },
  { id:'lightning-original', name:'Original Lightning', slot:'hitEffect', style:{color:0x66ccff,spark:1.60,debris:20,ring:true,flash:0.22,life:0.36} },
  { id:'lightning-violet', name:'Violet Lightning', slot:'hitEffect', style:{color:0xb388ff,spark:1.60,debris:20,ring:true,flash:0.22,life:0.36} },
  { id:'flames-red', name:'Flames (Red)', slot:'hitEffect', style:{color:0xff6d00,spark:1.45,debris:18,ring:false,flash:0.15,life:0.34} },
  { id:'flames-black', name:'Flames (Black)', slot:'hitEffect', style:{color:0x212121,spark:1.45,debris:18,ring:true,flash:0.10,life:0.34} },
  { id:'comic-pow', name:'Comic Effect', slot:'hitEffect', style:{color:0xffeb3b,spark:1.80,debris:22,ring:true,flash:0.25,life:0.40} },
  { id:'coins', name:'Coins Effect', slot:'hitEffect', style:{color:0xffc400,spark:1.20,debris:24,ring:false,flash:0.08,life:0.38} },
  { id:'chaos', name:'Chaos Effect', slot:'hitEffect', style:{color:0x00e5ff,spark:1.70,debris:20,ring:true,flash:0.20,life:0.36} },
  { id:'hyper-shell', name:'Hyper Shell', slot:'hitEffect', style:{color:0x69f0ae,spark:1.50,debris:14,ring:true,flash:0.18,life:0.34} },
  { id:'none', name:'None (clean)', slot:'hitEffect', style:{color:0xffffff,spark:0.00,debris:0,ring:false,flash:0.00,life:0.01} },
  { id:'ko-default', name:'K.O. Default', slot:'koEffect', style:{color:0xffe9a8,spark:2.10,debris:24,ring:true,flash:0.32,life:0.45} },
  { id:'ko-comic', name:'K.O. Comic', slot:'koEffect', style:{color:0xffeb3b,spark:2.40,debris:28,ring:true,flash:0.35,life:0.50} },
  { id:'aura-dark-purple', name:'Dark Aura (Purple)', slot:'aura', style:{color:0x6a1b9a,spark:1.00,debris:8,ring:false,flash:0.00,life:0.50} },
  { id:'aura-vigor-purple', name:'Vigor (Purple)', slot:'aura', style:{color:0xab47bc,spark:1.00,debris:8,ring:false,flash:0.00,life:0.50} },
  { id:'aura-fiery-arm', name:'Fiery Arm Aura', slot:'aura', style:{color:0xff7043,spark:1.10,debris:10,ring:false,flash:0.05,life:0.45} },
  { id:'aura-lightning-yellow', name:'Lightning Aura (Yellow)', slot:'aura', style:{color:0xffee58,spark:1.10,debris:10,ring:false,flash:0.05,life:0.45} },
  { id:'effect-butterflies-blue-pink', name:'Butterflies (Blue & Pink)', slot:'effect', style:{color:0x82b1ff,spark:0.90,debris:12,ring:false,flash:0.00,life:0.60} },
  { id:'effect-butterflies-green-yellow', name:'Butterflies (Green & Yellow)', slot:'effect', style:{color:0xb9f6ca,spark:0.90,debris:12,ring:false,flash:0.00,life:0.60} },
  { id:'trail-default', name:'Movement Trail Default', slot:'trail', style:{color:0xffffff,spark:0.70,debris:6,ring:false,flash:0.00,life:0.30} },
]);
const LS_KEY = 'wh_hit_effects_v1';
const byId = new Map(HIT_EFFECT_TEMPLATES.map(t => [t.id, t]));
export function hitEffectTemplates(slot) {
  return slot ? HIT_EFFECT_TEMPLATES.filter(t => t.slot === slot) : [...HIT_EFFECT_TEMPLATES];
}
export function hitEffectTemplate(id) { return byId.get(id) || byId.get('default'); }
function load() {
  try { return JSON.parse(globalThis.localStorage?.getItem(LS_KEY) || '{}') || {}; }
  catch { return {}; }
}
export function getHitEffectSelection(characterId, attireId = 'attire1') {
  const rec = load()[`${characterId}:${attireId}`] || load()[characterId] || {};
  return { hitEffect:'default', koEffect:'ko-default', aura:null, effect:null, trail:null, ...rec };
}
export function setHitEffectSelection(characterId, slot, templateId, attireId = 'attire1') {
  const t = byId.get(templateId);
  if (!t || t.slot !== slot) throw new Error(`hit-effects: ${templateId} is not a ${slot} template`);
  const all = load(); const key = `${characterId}:${attireId}`;
  all[key] = { ...getHitEffectSelection(characterId, attireId), [slot]: templateId };
  globalThis.localStorage?.setItem(LS_KEY, JSON.stringify(all));
  return all[key];
}
/* Resolve contact presentation: selected template style scaled by
   contact type (hit/heavy/counter/block/grab/ko/surge), so swapping
   the template recolors/resizes every contact effect for that fighter. */
const CONTACT_SCALE = { hit:1, heavy:1.35, counter:1.6, block:0.65, grab:1.2, ko:2.1, surge:1.8 };
export function resolveHitEffectStyle(characterId, contactType = 'hit', attireId = 'attire1') {
  const sel = getHitEffectSelection(characterId, attireId);
  const t = hitEffectTemplate(contactType === 'ko' ? sel.koEffect : sel.hitEffect);
  const k = CONTACT_SCALE[contactType] ?? 1;
  return { templateId:t.id, name:t.name, slot:t.slot, color:t.style.color,
    spark:t.style.spark * k, debris:Math.round(t.style.debris * k),
    ring:t.style.ring || k >= 1.35, flash:t.style.flash, life:t.style.life };
}
export const CREATION_TAXONOMY_PATH = 'game/data/customization/creation-taxonomy-tekken8-wwe2k.json';
