// DOA / AKI / Def Jam / Fire Pro (F4,F10,F11,F13) / KOC2 system resolvers.
// Pure functions, no engine imports. Data: game/data/doa-aki-defjam-koc2-registry.json
// Clips: game/assets/anim/doa6-wh/*_stance.json, game/assets/anim/wrestling-wh/*.json
// — Muse Cape (doa-aki-defjam-koc2 lane)

// ---- DOA 4-way hold triangle (strike > throw > hold > strike) ----
export const DOA_HOLD_INPUTS = Object.freeze({
  '8H': 'high', '4H': 'mid-punch', '6H': 'mid-kick', '2H': 'low',
});
export function doaHoldClass(input) {
  return DOA_HOLD_INPUTS[input] || null;
}
export function doaHoldBeats(holdClass, strikeClass) {
  return holdClass != null && holdClass === strikeClass;
}
export function doaTriangleWinner(a, b) {
  // a/b: 'strike' | 'throw' | 'hold'
  if (a === b) return null;
  const beats = { strike: 'throw', throw: 'hold', hold: 'strike' };
  return beats[a] === b ? a : b;
}

// ---- AKI grapple grammar (weak tap / strong hold + direction) ----
export const AKI_SLOTS = Object.freeze([
  'front-weak-grapple', 'front-strong-grapple', 'front-special-grapple',
  'back-weak-grapple', 'back-strong-grapple', 'back-special-grapple',
  'ground-grapple', 'turnbuckle', 'irish-whip', 'running', 'aerial',
  'strike', 'counter', 'taunt',
]);
export function akiSlot({ position = 'front', strength = 'weak', direction = null } = {}) {
  if (position === 'ground') return 'ground-grapple';
  if (position === 'turnbuckle') return 'turnbuckle';
  if (position === 'running') return 'running';
  if (position === 'air') return 'aerial';
  const base = position === 'back' ? 'back' : 'front';
  const tier = strength === 'special' ? 'special'
    : strength === 'strong' ? 'strong' : 'weak';
  return `${base}-${tier}-grapple${direction ? ':' + direction : ''}`;
}

// ---- Def Jam style kits (data wired; clip_ref null until .orl bytes held) ----
export const DEFJAM_STYLES = Object.freeze(['STF', 'MAR', 'WRE', 'SUB', 'KIC']);
export function defjamKit(registry, style) {
  const kit = registry?.defjam?.style_kits?.[style];
  if (!kit) return null;
  return { style, fighters: kit.fighters, clipRef: kit.clip_ref,
           playable: kit.clip_ref != null };
}

// ---- KOC2 clip lookup over the wired converted-clip index ----
export function koc2Clip(registry, move, side = 'P1') {
  const entry = registry?.koc2?.moves?.[move];
  if (!entry) return null;
  const file = entry[side] || entry.P1 || null;
  return file ? { move, side: entry[side] ? side : 'P1',
                  path: 'teardown/king-of-colosseum-2/preview-clips/converted/koc2/' + file }
              : null;
}

// ---- Fire Pro F4: sim mode resolver (consumes F1-F3-shaped data) ----
// logic: { [context]: { [moveId]: weight } }, priority: [{trigger, followUp, pct}]
// rng: () => [0,1). Returns the move the CPU picks; a landed priority
// trigger queues its follow-up by percentage, exactly the F3 rule, so sim
// and played matches share one resolver (F4 = no player seat).
export function fireProSimPick({ logic = {}, priority = [], context = 'standing',
                                 lastLanded = null, phase = 'med', rng = Math.random } = {}) {
  for (const chain of priority) {
    if (chain.trigger === lastLanded) {
      const pct = chain.pct?.[phase] ?? chain.pct?.med ?? 0;
      if (rng() * 100 < pct) return { move: chain.followUp, via: 'priority' };
    }
  }
  const table = logic[context] || {};
  const entries = Object.entries(table).filter(([, w]) => w > 0);
  if (!entries.length) return { move: null, via: 'empty-table' };
  const total = entries.reduce((s, [, w]) => s + w, 0);
  let roll = rng() * total;
  for (const [move, w] of entries) {
    roll -= w;
    if (roll <= 0) return { move, via: 'logic' };
  }
  return { move: entries[entries.length - 1][0], via: 'logic' };
}

// ---- Fire Pro F10: layered parts, per-part scale 0%-200% ----
export function fireProPartScale(pct) {
  if (typeof pct !== 'number' || !Number.isFinite(pct)) return null;
  return Math.min(200, Math.max(0, pct)) / 100;
}
export function fireProValidateParts(parts = []) {
  const errors = [];
  for (const p of parts) {
    if (!p.id) errors.push('part missing id');
    if (fireProPartScale(p.scalePct ?? 100) === null) {
      errors.push(`part ${p.id}: scalePct not a number`);
    }
    if ((p.scalePct ?? 100) < 0 || (p.scalePct ?? 100) > 200) {
      errors.push(`part ${p.id}: scalePct outside 0-200`);
    }
  }
  return { ok: errors.length === 0, errors };
}

// ---- Fire Pro F11: Move Forge assembly format ----
// A forged move = ordered segments, each a position class + clip ref,
// plus property flags. Validation only; editor UI is the creation lane's.
export const MOVE_FORGE_POSITIONS = Object.freeze([
  'standing', 'front-grapple', 'back-grapple', 'ground-head', 'ground-legs',
  'corner', 'diving', 'running', 'counter', 'finisher',
]);
export function fireProValidateForgedMove(move = {}) {
  const errors = [];
  if (!move.name) errors.push('move missing name');
  if (!Array.isArray(move.segments) || !move.segments.length) {
    errors.push('move needs at least one segment');
  }
  for (const [i, s] of (move.segments || []).entries()) {
    if (!MOVE_FORGE_POSITIONS.includes(s.position)) {
      errors.push(`segment ${i}: unknown position ${s.position}`);
    }
    if (!s.clipRef) errors.push(`segment ${i}: missing clipRef`);
  }
  return { ok: errors.length === 0, errors,
           frames: (move.segments || []).reduce((n, s) => n + (s.frames || 0), 0) };
}

// ---- Fire Pro F13: ring / entrance as data ----
export function fireProRing(ring = {}) {
  const slots = ['mat', 'ropes', 'apron', 'posts', 'turnbuckles'];
  const missing = slots.filter((s) => !ring[s]);
  return { ok: missing.length === 0, missing,
           entrance: Array.isArray(ring.entrance) ? ring.entrance : [] };
}
