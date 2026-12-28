/* ============================================================
   WESTERN HEART — Tekken fight-feel completion layer (2026-12-28)
   Pure, DOM-free, headless-testable. Builds on combat-core.js /
   combat-systems.js / fighter.js receiveHit; replaces nothing,
   changes no style, controls or core movesets.

   Audit of main 85a46b16 (Dec 28) found most of the Tekken fight
   list already wired in fighter.js/game.js (hit/block reaction,
   guard stun from frame advantage, chip + recoverable pool,
   hitstop tiers, spark tiers, camera shake, juggle scaling +
   screw/tornado extender, wall splat, ground states FUFT/FDFA…,
   throw-break windows, rage, collision pushboxes). The pieces
   below were the actual gaps and are wired by this lane:
     1. TRACKING / HOMING — contact used one fixed lateral gate
        (|dz| > 0.75 whiffs) for every move, so a sidestep beat
        homing moves and tracking moves alike. Tekken: linear
        moves whiff a sidestep, tracking moves catch one side /
        re-align, homing moves catch both sides.
     2. PUSHBACK TRANSFER — block pushback moved only the
        defender; with the defender's back to the wall the spacing
        Tekken creates never appeared. Tekken: the pushback the
        wall refuses transfers to the attacker.
     3. TECH / WAKEUP OPTIONS — knockdown auto-rose into idle;
        combat-systems WAKEUPS was an orphan list. Tekken: hold
        back = back roll, tap/hold up/down = side roll, neutral =
        stand, buffered limb = rising attack (existing buffer),
        ground-stance moves (FUFT. etc.) keep priority.
     4. KO SLOW-MO — KO had hitstop only. Tekken: the killing
        blow drops into brief slow motion before the round ends.
     5. WHIFF RECOVERY MARKING — a swing that connected with
        nothing left no record; recovery was implicit. Tekken:
        whiff = full recovery, punishable by anything whose
        startup fits the remaining recovery. Now marked once per
        swing for practice/AI/announcer consumers.
   Per-move flags are read from the move record only (homing /
   tracking / weakSide / pushback), never invented: a move with
   no tracking data stays linear, exactly as before this lane.
   ============================================================ */

export const FRAME = 1 / 60;

/* ---- 1. tracking / homing ---- */
// Lateral (z) distance a move still connects across. Baseline is the
// pre-existing combat-core gate; tracking/homing widen it Tekken-style.
export const LATERAL_BASE = 0.75;    // linear move: sidestep evades
export const LATERAL_TRACKING = 1.05; // tracking move: catches a step
export const LATERAL_HOMING = 1.65;   // homing move: catches both sides

function _flag(move, names) {
  if (!move) return false;
  for (const n of names) if (move[n]) return true;
  const bags = [move.t8, move.t7, move.props, move.properties];
  for (const b of bags) {
    if (!b) continue;
    if (Array.isArray(b)) { if (b.some((v) => names.includes(String(v).toLowerCase()))) return true; }
    else for (const n of names) if (b[n]) return true;
  }
  const note = String(move.note || move.notes || '').toLowerCase();
  return names.some((n) => note.includes(n));
}

/** 'homing' | 'tracking' | 'linear' for a move record (data-driven). */
export function trackingClass(move) {
  if (_flag(move, ['homing'])) return 'homing';
  if (_flag(move, ['tracking', 'tracks'])) return 'tracking';
  return 'linear';
}

/**
 * Lateral tolerance in metres for this move against a defender who
 * stepped to `stepSide` ('SSL' | 'SSR' | null). A tracking move with a
 * declared weakSide still whiffs a step to that side (Tekken weak-side
 * tracking); homing never whiffs on side.
 */
export function lateralTolerance(move, stepSide = null) {
  const cls = trackingClass(move);
  if (cls === 'homing') return LATERAL_HOMING;
  if (cls === 'tracking') {
    const weak = move && (move.weakSide || move.weak_side);
    if (weak && stepSide && String(weak).toUpperCase() === String(stepSide).toUpperCase()) return LATERAL_BASE;
    return LATERAL_TRACKING;
  }
  return LATERAL_BASE;
}

/** Does a defender at lateral offset dz evade this move by stepping? */
export function sidestepEvades(move, dz, stepSide = null) {
  return Math.abs(Number(dz) || 0) > lateralTolerance(move, stepSide);
}

/* ---- 2. pushback + wall transfer ---- */
/**
 * Pushback velocities for a blocked (or clean) hit. `knock` is the
 * move's existing knock value (fighter.js: defender vx = knock on hit,
 * knock*0.5 on block); an authored move.pushback overrides the block
 * value. When the defender is at the wall, the share the wall refuses
 * transfers to the attacker so the Tekken spacing still opens.
 * Returns { defender, attacker } as speeds away from each other (>= 0).
 */
export function pushbackFor(move, { blocked = true, defenderAtWall = false } = {}) {
  const knock = Math.max(0, Number(move && move.knock) || 0);
  const authored = Number(move && move.pushback);
  const base = blocked
    ? (Number.isFinite(authored) && authored > 0 ? authored : knock * 0.5)
    : knock;
  if (!defenderAtWall) return { defender: base, attacker: 0 };
  // Wall refuses the defender's travel: defender keeps a token slide,
  // attacker takes the rest of the spacing (Tekken wall pushback).
  return { defender: base * 0.15, attacker: base * 0.85 };
}

/* ---- 3. tech / wakeup ---- */
// Tekken wakeup table. Frames at 60 Hz; invuln covers the roll itself
// (tech rolls are strike-invulnerable while rolling, throwable on the
// stand — WH invuln is strike+throw, noted in the lane doc).
export const WAKEUP_OPTIONS = {
  stand:        { frames: 18, invulnFrames: 0,  dx: 0,    dz: 0 },
  back_roll:    { frames: 30, invulnFrames: 16, dx: -1.1, dz: 0 },
  side_roll:    { frames: 28, invulnFrames: 16, dx: 0,    dz: 1.0 },
  rise_kick_low:{ frames: 26, invulnFrames: 0,  dx: 0.3,  dz: 0 },
  rise_kick_mid:{ frames: 24, invulnFrames: 0,  dx: 0.3,  dz: 0 },
};

/**
 * Wakeup option from the stick held as the knockdown ends (Tekken:
 * hold b = back roll, u/d = side roll toward that side, anything
 * else = stand). Direction is facing-relative, same vocabulary as
 * fighter.setStick. Returns { option, frames, invulnSec, dx, dz }
 * with dx facing-relative (negative = away from the opponent).
 */
export function wakeupForStick(dir) {
  const d = String(dir || 'n').toLowerCase();
  let option = 'stand', dzSign = 1;
  if (d === 'b' || d === 'd/b' || d === 'u/b') option = 'back_roll';
  else if (d === 'u' || d === 'u/f') { option = 'side_roll'; dzSign = 1; }
  else if (d === 'd' || d === 'd/f') { option = 'side_roll'; dzSign = -1; }
  const o = WAKEUP_OPTIONS[option];
  return { option, frames: o.frames, invulnSec: o.invulnFrames * FRAME, dx: o.dx, dz: o.dz * dzSign };
}

/** Rising attack from a buffered limb press on the ground (3 = low, 4 = mid). */
export function wakeupForPress(name) {
  const n = String(name || '');
  if (n === '3') return { option: 'rise_kick_low', ...WAKEUP_OPTIONS.rise_kick_low };
  if (n === '4') return { option: 'rise_kick_mid', ...WAKEUP_OPTIONS.rise_kick_mid };
  return null;
}

/* ---- 4. KO slow-mo ---- */
// Tekken KO beat: brief deep slow motion on the killing blow, then
// the round-end flow takes over. Scale/duration in real seconds.
export const KO_SLOWMO = { scale: 0.22, duration: 0.85 };
export function koSlowmoScale(timerSec) {
  return timerSec > 0 ? KO_SLOWMO.scale : 1;
}

/* ---- 5. whiff recovery ---- */
/**
 * Whiff record for a swing that connected with nothing: full recovery
 * remains (Tekken never shortens a whiff), and any punish whose
 * startup fits inside that recovery is guaranteed.
 */
export function whiffRecovery(move) {
  const recoverySec = Math.max(0, Number(move && move.recovery) || 0);
  return {
    recoverySec,
    recoveryFrames: Math.round(recoverySec / FRAME),
    punishableByStartupFrames: Math.floor(recoverySec / FRAME),
  };
}
export function isWhiffPunishable(move, punishStartupFrames) {
  return Number(punishStartupFrames) <= whiffRecovery(move).punishableByStartupFrames;
}

/* ---- audit registry: the full Tekken fight list, exact state ----
   held = data/asset in hand, wired = live code path on main,
   proven = test or in-engine proof merged. This lane moves the
   five gaps above from unwired to wired+unit-proven; owner eye /
   device playtest stays owed for the whole list (board item). */
export const FIGHT_FEEL_SYSTEMS = [
  'hit-reaction', 'block-reaction', 'pushback', 'guard-stun', 'spark',
  'hitstop', 'collision', 'tracking', 'whiff-recovery', 'juggle',
  'wall', 'ground', 'tech', 'wakeup', 'throw-break', 'chip', 'rage',
  'sound', 'camera-shake', 'slowmo', 'ko',
];
