/* WESTERN HEART — Source-universe systems (PR #2018 list, rest-of-list lane)
   Clean-room: every system below is WH-original code written from the
   documented design shape of its source. No source-game code, data,
   numbers, names, models, anims or voices are copied. Retail rows whose
   value is extracted assets (meshes/clips) stay registry-only with exact
   blockers in docs/SOURCE-UNIVERSE-WIRE-20261223.md — never faked here.
   Coordinated lanes NOT duplicated: Def Jam / Urban Reign / Tekken 8 /
   Nioh / DOA (owned by their lanes; registry marks them other-lane).
   Pure + headless-testable: no DOM, no THREE. — Muse Cape */
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const TAU = Math.PI * 2;
export const wrapAngle = a => ((a + Math.PI) % TAU + TAU) % TAU - Math.PI;

/* ---------- P0 AKI grapple grammar (No Mercy / VPW2 design shape) ----------
   Weak/strong grapple x direction selects a slot; spirit gates specials;
   reversal is a timed window scaled by defender spirit; limb damage
   accumulates per limb and feeds submission/finisher availability. */
export const AKI_DIRECTIONS = Object.freeze(['neutral', 'up', 'down', 'left', 'right']);
export function akiGrappleSlot({ strength = 'weak', direction = 'neutral', foeState = 'standing', spirit = 0 } = {}) {
  if (!AKI_DIRECTIONS.includes(direction)) return null;
  if (foeState === 'downed') return { slot: `ground-${direction}`, tier: strength, spiritCost: 0 };
  if (foeState === 'cornered') return { slot: `corner-${direction}`, tier: strength, spiritCost: strength === 'strong' ? 10 : 0 };
  if (strength === 'special') return spirit >= 100 ? { slot: `special-${direction}`, tier: 'special', spiritCost: 100 } : null;
  return { slot: `${strength}-${direction}`, tier: strength, spiritCost: strength === 'strong' ? 5 : 0 };
}
export function akiReversalWindow({ defenderSpirit = 0, attackerTier = 'weak' } = {}) {
  const base = attackerTier === 'special' ? 6 : attackerTier === 'strong' ? 10 : 14; // frames @60, WH tuning
  return Math.round(base + clamp(defenderSpirit, 0, 100) / 10);
}
export function applyLimbDamage(limbs, limb, amount) {
  const next = { head: 0, torso: 0, armL: 0, armR: 0, legL: 0, legR: 0, ...limbs };
  if (!(limb in next)) return next;
  next[limb] = clamp(next[limb] + amount, 0, 100);
  return next;
}
export const akiSubmissionReady = (limbs, limb) => (limbs?.[limb] ?? 0) >= 70;

/* ---------- P0 procedural layer (own code, upgrades every clip) ---------- */
/** Two-bone IK in the plane: returns joint angles for lengths l1,l2 to reach (x,y). */
export function twoBoneIK(l1, l2, x, y, bend = 1) {
  const d = clamp(Math.hypot(x, y), Math.abs(l1 - l2) + 1e-6, l1 + l2 - 1e-6);
  const cosElbow = clamp((d * d - l1 * l1 - l2 * l2) / (2 * l1 * l2), -1, 1);
  const elbow = bend * Math.acos(cosElbow);
  const shoulder = Math.atan2(y, x) - Math.atan2(l2 * Math.sin(elbow), l1 + l2 * Math.cos(elbow));
  return { shoulder, elbow, reach: d, clamped: Math.hypot(x, y) > l1 + l2 };
}
export function lookAtYaw(currentYaw, from, to, maxTurn) {
  const want = Math.atan2(to.x - from.x, to.z - from.z);
  const delta = clamp(wrapAngle(want - currentYaw), -maxTurn, maxTurn);
  return wrapAngle(currentYaw + delta);
}
export const breathingOffset = (t, rate = 0.25, amp = 0.012) => Math.sin(t * TAU * rate) * amp;
/** One spring-bone step (semi-implicit Euler); returns {pos, vel}. */
export function springStep(pos, vel, target, stiffness, damping, dt) {
  const v = vel + ((target - pos) * stiffness - vel * damping) * dt;
  return { pos: pos + v * dt, vel: v };
}
/** Directional hit impulse: push defender away from attacker, scaled by mass ratio. */
export function hitImpulse(attacker, defender, power, attackerMass = 1, defenderMass = 1) {
  const dx = defender.x - attacker.x, dz = defender.z - attacker.z;
  const len = Math.hypot(dx, dz) || 1;
  const s = power * (attackerMass / Math.max(defenderMass, 0.01));
  return { x: dx / len * s, z: dz / len * s, up: power * 0.35 };
}

/* ---------- P0 CC0 / free asset registries (paths verified held on main) ---------- */
export const CC0_HELD = Object.freeze([
  { source: 'Quaternius UAL glTF', license: 'CC0', path: 'assets/free-pull-1/quaternius/gltf-animations/glTF/AnimationLibrary_Godot_Standard.gltf', slot: 'locomotion/stance fallback retarget' },
  { source: 'Quaternius UAL FBX', license: 'CC0', path: 'assets/free-pull-1/quaternius/animations/UAL1_Standard.fbx', slot: 'locomotion/stance fallback retarget' },
  { source: 'KayKit adventurers parts', license: 'CC0', path: 'customization/parts/kaykit-adventurers/', slot: 'CAW parts' },
  { source: 'KayKit accessories', license: 'CC0', path: 'game/assets/accessories/kaykit-adventurers/', slot: 'weapon/prop props' },
  { source: 'Kenney particles+audio', license: 'CC0', path: 'assets/free-pull-1/kenney/', slot: 'hit FX / impact SFX' },
  { source: 'Kenney mini-arena/survival/blaster', license: 'CC0', path: 'game/assets/accessories/', slot: 'arena props' },
  { source: 'ambientCG PBR (Poly Haven substitute held)', license: 'CC0', path: 'assets/free-pull-1/ambientcg/textures/', slot: 'arena PBR' },
]);
export const CMU_FIGHTING_HELD = Object.freeze(['135_04','135_07','135_09','135_11','13_17','143_23','143_24','144_05','144_07','144_09','144_13','144_20','144_26','14_01','17_10','86_06']
  .map(id => ({ id, path: `assets/free-pull-1/cmu-mocap/fighting/${id}.bvh`, license: 'CMU terms (ship in game)', slot: 'retarget candidate, BVH conversion owed' })));

/* ---------- P0 Yakuza-shape heat grammar (extends spirit-actions contexts) ----------
   Prop x style -> finisher id. WH-original ids; no source names/assets. */
export const HEAT_PROPS = Object.freeze(['chair', 'table', 'wall', 'car', 'sign', 'crate', 'railing', 'counter']);
export const HEAT_STYLES = Object.freeze(['brawler', 'rush', 'beast', 'legend']);
export function heatAction({ prop, style = 'brawler', gauge = 0, dist = 0 } = {}) {
  if (!HEAT_PROPS.includes(prop) || !HEAT_STYLES.includes(style)) return null;
  if (gauge < 1 || dist > 2.2) return null;
  return { id: `heat-${style}-${prop}`, gaugeCost: 1, damage: style === 'beast' ? 34 : style === 'legend' ? 38 : 28 };
}
export function styleSwitch(current, requested, unlocked = HEAT_STYLES) {
  return HEAT_STYLES.includes(requested) && unlocked.includes(requested) ? requested : current;
}

/* ---------- P0/P1 announcer spot-calls (WWE/AEW presentation + AAW mechanic) ---------- */
export function spotCallQueue(events, cooldownFrames = 180) {
  const out = []; let last = -Infinity;
  for (const e of [...events].sort((a, b) => a.frame - b.frame)) {
    if (e.frame - last >= cooldownFrames) { out.push({ frame: e.frame, call: e.call, priority: e.priority ?? 1 }); last = e.frame; }
  }
  return out;
}
export const entrancePlan = fighter => ({ fighter, beats: ['lights', 'music', 'walk', 'pose', 'announce'], skippable: true });

/* ---------- P1 SoulCalibur-shape: 8-way run, ring-out, guard impact ---------- */
export function eightWayRun(inputAngle, facingYaw) {
  const rel = wrapAngle(inputAngle - facingYaw);
  const sector = Math.round(rel / (Math.PI / 4));
  return ['forward', 'forward-right', 'right', 'back-right', 'back', 'back-left', 'left', 'forward-left'][((sector % 8) + 8) % 8];
}
export const ringOut = (pos, ringRadius) => Math.hypot(pos.x, pos.z) > ringRadius;
export function guardImpact({ timingFrames, window = 8 } = {}) {
  return timingFrames >= 0 && timingFrames <= window ? { result: 'repel', advantage: 12 } : { result: 'whiff', advantage: -18 };
}

/* ---------- P1 Virtua Fighter-shape frame math (data-first, WH numbers) ---------- */
export const frameAdvantage = ({ startup, active, recovery, blockstun }) => blockstun - (active + recovery);
export const punishableBy = (advantage, moves) => moves.filter(m => m.startup <= -advantage).map(m => m.id);

/* ---------- P1 Bloody Roar-shape form transform gate ---------- */
export function formTransform({ gauge = 0, form = 'base', hp01 = 1 } = {}) {
  if (form !== 'base') return { form, changed: false };
  if (gauge >= 100) return { form: 'beast', changed: true, drainPerSec: 4 };
  if (hp01 <= 0.25 && gauge >= 50) return { form: 'beast', changed: true, drainPerSec: 6, desperate: true };
  return { form, changed: false };
}

/* ---------- P1 Sifu-shape posture/parry ---------- */
export function postureHit(posture, { blocked = false, parried = false, power = 10 } = {}) {
  if (parried) return { posture, broken: false, attackerStunned: true };
  const next = clamp(posture + (blocked ? power : power * 0.4), 0, 100);
  return { posture: next, broken: next >= 100, attackerStunned: false };
}

/* ---------- P1 God Hand-shape custom combo chains ---------- */
export function buildComboChain(moveIds, catalogue, maxLen = 5) {
  const chain = [];
  for (const id of moveIds.slice(0, maxLen)) {
    const m = catalogue[id];
    if (!m) return { ok: false, reason: `unknown move ${id}`, chain };
    if (chain.length && !(catalogue[chain[chain.length - 1]].cancelInto || []).includes(m.family))
      return { ok: false, reason: `${chain[chain.length - 1]} cannot cancel into ${m.family}`, chain };
    chain.push(id);
  }
  return { ok: chain.length > 0, chain, totalFrames: chain.reduce((s, id) => s + catalogue[id].frames, 0) };
}

/* ---------- P1 Ikemen-shape state triggers (pattern study, own evaluator) ---------- */
export function evalTrigger(cond, state) {
  if (!cond || typeof cond !== 'object') return false;
  if (cond.all) return cond.all.every(c => evalTrigger(c, state));
  if (cond.any) return cond.any.some(c => evalTrigger(c, state));
  const v = state[cond.var];
  switch (cond.op) {
    case '>=': return v >= cond.value; case '<=': return v <= cond.value;
    case '==': return v === cond.value; case '!=': return v !== cond.value;
    default: return false;
  }
}

/* ---------- P1 deterministic rollback ring (GGPO-pattern, own code) ---------- */
export class RollbackRing {
  constructor(capacity = 16) { this.capacity = capacity; this.frames = new Map(); }
  save(frame, state) { this.frames.set(frame, structuredClone(state)); if (this.frames.size > this.capacity) this.frames.delete(Math.min(...this.frames.keys())); }
  load(frame) { const s = this.frames.get(frame); return s ? structuredClone(s) : null; }
  /** Resimulate from a corrected input: returns frames replayed, or -1 if too old. */
  rollbackTo(frame, step) {
    if (!this.frames.has(frame)) return -1;
    const latest = Math.max(...this.frames.keys());
    let state = this.load(frame);
    for (let f = frame; f < latest; f++) { state = step(state, f); this.save(f + 1, state); }
    return latest - frame;
  }
}
export const checksumState = s => { let h = 2166136261; const str = JSON.stringify(s); for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

/* ---------- P1 Skyrim-shape skills-by-use + Persona-shape availability ---------- */
export function skillByUse(skill, uses = 1) {
  let { level = 1, xp = 0 } = skill || {};
  xp += uses * 10;
  while (xp >= level * 100) { xp -= level * 100; level++; }
  return { level, xp, perksAvailable: Math.floor((level - 1) / 5) };
}
export const confidantAvailable = (schedule, day, slot) => (schedule?.[day] || []).includes(slot);

/* ---------- P1 Nemesis-shape rival generator (seeded; patent caution in registry) ---------- */
export function seededRng(seed) { let s = seed >>> 0 || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; }
const RIVAL_TRAITS = ['vengeful', 'showboat', 'cautious', 'berserk', 'technical', 'iron-jaw', 'glass-cannon', 'crowd-favourite'];
export function generateRival(seed, name) {
  const rng = seededRng(seed);
  const pick = arr => arr[Math.floor(rng() * arr.length)];
  const strength = pick(RIVAL_TRAITS); let weakness = pick(RIVAL_TRAITS);
  if (weakness === strength) weakness = RIVAL_TRAITS[(RIVAL_TRAITS.indexOf(strength) + 1) % RIVAL_TRAITS.length];
  return { name, strength, weakness, level: 1 + Math.floor(rng() * 10), winsVsPlayer: 0, lossesVsPlayer: 0, promoted: false };
}
export function rivalAfterBout(rival, playerWon) {
  const r = { ...rival };
  if (playerWon) { r.lossesVsPlayer++; } else { r.winsVsPlayer++; r.level++; r.promoted = true; }
  return r;
}

/* ---------- P1 Spore-shape part-grammar CAW derivation ---------- */
export const PART_CATEGORIES = Object.freeze(['head', 'torso', 'arms', 'legs', 'tail', 'wings', 'horns', 'weapon']);
export function deriveFromParts(parts) {
  const stats = { power: 5, speed: 5, reach: 5, defense: 5 };
  const seen = new Set();
  for (const p of parts || []) {
    if (!PART_CATEGORIES.includes(p.category) || seen.has(p.category)) continue;
    seen.add(p.category);
    for (const k of Object.keys(stats)) stats[k] = clamp(stats[k] + (p[k] || 0), 1, 20);
  }
  return { stats, partCount: seen.size, complete: ['head', 'torso', 'arms', 'legs'].every(c => seen.has(c)) };
}

/* ---------- P2 design systems (cheap native adds) ---------- */
export function armorBreak(armor, power) { const next = clamp(armor - power, 0, 100); return { armor: next, broken: armor > 0 && next === 0, damageMultiplier: next === 0 ? 1.25 : 1 }; } // Fighting Vipers shape
export function teamUpAttack({ partnersAlive, gauge, dist }) { return partnersAlive >= 2 && gauge >= 50 && dist < 3 ? { id: 'team-up', damage: 36, gaugeCost: 50 } : null; } // Project Justice shape
export function arena4pScore(players) { return [...players].sort((a, b) => (b.kos - b.falls) - (a.kos - a.falls)).map((p, i) => ({ id: p.id, score: p.kos - p.falls, place: i + 1 })); } // Power Stone shape
export const weaponDuelStance = (stance, allowed = ['high', 'mid', 'low']) => allowed.includes(stance) ? stance : 'mid'; // Bushido Blade shape
export const freeRoamGrapplePosition = (dist, heightDelta = 0) => dist > 2.5 ? 'none' : heightDelta > 0.5 ? 'elevated' : heightDelta < -0.5 ? 'below' : 'level'; // Ehrgeiz/Tobal shape
export const sidestepWeapon = dir => ['left', 'right'].includes(dir) ? { evade: dir, counterWindow: 10 } : null; // Last Bronx/Toshinden shape
export function dojoDrill(progress, target = 10) { const next = clamp(progress + 1, 0, target); return { progress: next, mastered: next >= target }; } // Shenmue shape
export function crowdWave(wave, alive) { return alive > 0 ? { spawn: 0, wave } : { spawn: Math.min(3 + wave, 8), wave: wave + 1 }; } // SoR/Spikeout/Dynamite Cop shape
export const validateCreatedFighter = f => ['name', 'parts', 'moves'].filter(k => !f?.[k] || (Array.isArray(f[k]) && !f[k].length)); // UPW/AAW creator shape
export const BRAWLER_MODE_BLUEPRINT = Object.freeze({ stages: 'linear-scroll', players: '1-4 coop', waves: 'crowdWave', bosses: 'rival generator' }); // OpenBOR shape, own design
