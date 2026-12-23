/* ============================================================
   WESTERN HEART — knockdown-select.js (owner verdict 2026-12-22
   18:46 CST: match smoother / better rigs / animations better,
   still knockdowns/movements glitchy/buggy, wrong animation in
   some places, a lot of room to improve)

   Pure selection rules audited against fighter.js receiveHit /
   _tickState / _animate (source = held T3/T7/T8 move flags:
   launch, knockdown, level, knock). Wrong places found:
   1. move.knockdown only knocked down on COUNTER hit — a normal
      knockdown move (sweep, knockdown mid) played hitstun.
   2. Every knockdown got the launch pop (vy 4.6) + 'launch'
      clip, so grounded sweeps floated like juggles.
   3. Knockdown exit snapped straight to idle/stance — no getup
      state, body teleported from lying to standing in one frame.
   4. Walk/idle flickered at the single 0.4 m/s threshold and
      walk direction read raw vx sign in places (backwards walk
      when facing flipped mid-step).
   This module is the one place those picks are made; fighter.js
   consumes it. Pantera throws untouched (grab path unchanged).
   ============================================================ */

export const GETUP_SEC = 0.35; // Tekken getup window, vulnerable

/* Classify a landed hit. move: {launch, knockdown, isGrab, knock,
   level}. ctx: {counter, airborne, bt}. Returns the state kind,
   initial vy, stun floor, ground orientation and clip slot. */
export function classifyKnockdown(move, ctx = {}) {
  const m = move || {};
  if (m.isGrab)
    return { kind: 'grab', state: 'knockdown', vy: 5.2, stun: 0.55,
             clip: 'launch', faceDown: !!ctx.bt, headTowards: !!ctx.bt };
  if (m.launch)
    return { kind: 'launch', state: 'knockdown', vy: 4.6, stun: 0.55,
             clip: 'launch', faceDown: !!ctx.bt, headTowards: !!ctx.bt };
  const kd = !!m.knockdown || (m.knock || 0) >= 6;
  if (kd) {
    const sweep = m.level === 'low' && !ctx.airborne;
    return { kind: sweep ? 'sweep' : 'knockdown', state: 'knockdown',
             // Grounded knockdowns stay low: sweep trips in place,
             // knockdown mid falls back — neither floats like a launch.
             vy: ctx.airborne ? 2.6 : sweep ? 1.2 : 2.6,
             stun: 0.55, clip: 'ko',
             faceDown: !!ctx.bt, headTowards: !!ctx.bt };
  }
  return { kind: 'hitstun', state: 'hitstun', vy: 0, stun: 0,
           clip: 'hit', faceDown: false, headTowards: false };
}

/* Ground-state order by how the fighter fell (existing fighter.js
   rule, kept exact): head-towards/face-down first. */
export function groundStateOrder({ headTowards, faceDown } = {}) {
  return headTowards
    ? (faceDown ? ['FDFA', 'FUHT', 'FUFA', 'FUFT'] : ['FUHT', 'FUFA', 'FDFA', 'FUFT'])
    : (faceDown ? ['FDFT', 'FUFT'] : ['FUFT', 'FDFT']);
}

/* Getup presentation: rise over GETUP_SEC with lean easing from the
   knockdown lean to neutral; clip = bank getup slot if a bank ever
   bakes one, else stance (never the launch/ko clip standing up). */
export function getupLean(stateT, fromLean = 0.9) {
  const k = Math.max(0, Math.min(1, stateT / GETUP_SEC));
  return fromLean * (1 - k) * (1 - k);
}
export function getupClip(t3actions) {
  if (t3actions && t3actions.getup) return 'getup';
  return 'stance';
}

/* Movement selection with hysteresis: enter walk above 0.4 m/s,
   leave below 0.25 — no idle/walk flicker at the threshold.
   Direction is facing-relative (forward = vx sign == facing). */
export function walkSelect({ vx = 0, vz = 0, facing = 1, brawler = false,
                             onGround = true, wasWalk = false } = {}) {
  const speed = brawler ? Math.hypot(vx, vz) : Math.abs(vx);
  const walk = onGround && speed > (wasWalk ? 0.25 : 0.4);
  const dirSign = Math.abs(vx) > 0.05 ? (Math.sign(vx) === facing ? 1 : -1) : 1;
  return { state: walk ? 'walk' : 'idle', dirSign,
           clip: walk ? (dirSign < 0 ? 'walkBack' : 'walkFwd') : 'stance' };
}
