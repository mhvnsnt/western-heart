/* WESTERN HEART — Creation picker UI binding (Dec 26, 2026, Muse Fringe).
   One picker, two surfaces: Character Creation and Moveset Creation
   (Create-A-Moveset) show the SAME Tekken 8-style Effects slots
   (Hit Effect / Aura / Trail / K.O. Effect) from hit-effects-actual.js,
   plus the FightMan shelf entries (429, shelved/not playable) attachable
   to a Western Heart host in Moveset Creation.
   Only effects already in files are listed. No new/procedural effects
   (PR #2162 UNUSED_DO_NOT_USE). Tekken 8 effect assets held = 0; slots
   ready, assets slot in by id when held. Node-safe: render model is pure,
   mount*() only touches DOM when a document/root is passed. */
import {
  CREATION_SLOTS, EFFEKSEER_LAYERS, AURA_LIBRARY_PARTS,
  TEKKEN8_EFFECT_ASSETS_HELD, validateSelection, saveSelection, selectionFor,
} from './hit-effects-actual.js';
import {
  FIGHTMAN_SHELF, FIGHTMAN_SELECTABLE_KINDS,
  listFightManSelectable, buildFightManMovesetSelection,
} from './fightman-shelf-moveset-creator.js';

export const PICKER_SURFACES = Object.freeze(['character-creation', 'moveset-creation']);
const LABELS = { actual: 'Actual (in-match default)', 'nebula-dust': 'Nebula Dust', none: 'None' };
export function effectLabel(id) {
  if (LABELS[id]) return LABELS[id];
  const e = EFFEKSEER_LAYERS[id];
  if (!e) throw new Error(`unknown effect id: ${id} (only effects already in files)`);
  return id.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    + (e.wasUnused ? ' (was unused, now selectable)' : '');
}
/** Pure render model both creation surfaces render identically. */
export function pickerModel({ surface, charId = 'default', storage } = {}) {
  if (!PICKER_SURFACES.includes(surface)) throw new Error(`unknown picker surface: ${surface}`);
  const current = selectionFor(charId, storage);
  return {
    surface, charId, tekken8EffectAssetsHeld: TEKKEN8_EFFECT_ASSETS_HELD,
    slots: Object.entries(CREATION_SLOTS).map(([slot, def]) => ({
      slot, label: def.label, tekken8Slot: def.tekken8Slot,
      value: current[slot],
      options: def.options.map((id) => ({ id, label: effectLabel(id),
        file: EFFEKSEER_LAYERS[id]?.file ?? null, selected: id === current[slot] })),
    })),
    auraLibraryParts: AURA_LIBRARY_PARTS, // playable:false, labeled, never faked
  };
}
/** Apply one slot change from either surface; persists per character. */
export function applyPickerChange({ charId, slot, value, storage } = {}) {
  if (!(slot in CREATION_SLOTS)) throw new Error(`unknown creation slot: ${slot}`);
  const next = { ...selectionFor(charId, storage), [slot]: value };
  return saveSelection(charId, validateSelection(next), storage);
}
/** FightMan shelf picker model (Moveset Creation only). Host must be a
    Western Heart character; FightMan himself is rejected by the builder. */
export function fightManPickerModel(registry, kind = null) {
  const entries = listFightManSelectable(registry, kind);
  return {
    source: { ...FIGHTMAN_SHELF }, kinds: [...FIGHTMAN_SELECTABLE_KINDS],
    totalSelectable: listFightManSelectable(registry).length,
    shown: entries.length, kind,
    entries: entries.map((e) => ({ id: e.id, label: e.label, kind: e.kind, slot: e.slot })),
  };
}
export function applyFightManPick({ registry, westernHeartHost, entryIds } = {}) {
  return buildFightManMovesetSelection({ registry, westernHeartHost, entryIds });
}
/** DOM mount (browser only). Builds labeled <select> per slot; change
    persists and calls onChange(selection). Returns the root element. */
export function mountEffectsPicker(root, { surface, charId, storage, onChange } = {}) {
  if (!root || typeof root.appendChild !== 'function') throw new Error('mountEffectsPicker: DOM root required');
  const doc = root.ownerDocument || globalThis.document;
  const model = pickerModel({ surface, charId, storage });
  for (const s of model.slots) {
    const wrap = doc.createElement('label');
    wrap.textContent = `${s.label} `;
    wrap.dataset.slot = s.slot; wrap.dataset.surface = surface;
    const sel = doc.createElement('select');
    sel.name = s.slot; sel.setAttribute('aria-label', s.tekken8Slot);
    for (const o of s.options) {
      const opt = doc.createElement('option');
      opt.value = o.id; opt.textContent = o.label; opt.selected = o.selected;
      sel.appendChild(opt);
    }
    sel.addEventListener('change', () => {
      const saved = applyPickerChange({ charId, slot: s.slot, value: sel.value, storage });
      onChange?.(saved);
    });
    wrap.appendChild(sel); root.appendChild(wrap);
  }
  return root;
}
