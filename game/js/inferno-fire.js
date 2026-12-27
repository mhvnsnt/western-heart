/* WESTERN HEART — Inferno specialty arena fire system (pure)
   Owner Dec 27 2026: NOT literal imported-rules. Our systems/mechanics:
   bigger impact = bigger flame, smaller impact = smaller flame.
   Better fire visual/physics. Tekken inputs/controls only.
   Supersedes the discrete PR #2222 logic (infernoAdd moveClass
   table light1..finisher100, linear height 0.8-2.5m, finish only
   at temp>=100+near+grabbed) — that stays as legacy reference;
   this module is the staged replacement. Pure, no renderer/DOM.
   Visual/physics contract for the renderer is exported below so
   the stage builder consumes numbers, not guesses. */

export const INFERNO_TUNING = Object.freeze({
  segments: 16,            // 4 sides x 4 — flame is LOCAL, not one wall value
  baseHeight: 0.55,        // m, idle flame at zero heat
  maxHeight: 3.1,          // m, hard cap (camera/readability)
  heatGain: 0.9,           // global heat per impact-energy point
  heatDecayPerSec: 2.2,    // fire cools if nobody feeds it
  burstDecay: 3.4,         // local spike spring damping (1/s-ish)
  burstStiffness: 26,      // spike spring: overshoot then settle
  hazardHeight: 2.15,      // m: segment this tall can end the round
  hazardHeat: 62,          // and global heat at least this (not 100)
  burnRadius: 1.15,        // m from flame line: burn DoT zone
  burnDpsAtMax: 6,         // scaled by local height, never instant
});

/* Continuous impact energy — the core owner rule. Any hit feeds
   the fire by HOW HARD it lands, not by a class label:
   damage + body speed at impact + fall height + wall/floor slam.
   A jab (dmg 5, slow) barely stirs it; a launcher into a high
   fall / wall splat / dive makes it roar. No move = instant 100. */
export function impactEnergy({ damage = 0, speed = 0, fallHeight = 0, wallSplat = false, floorSlam = false } = {}) {
  const d = Math.max(0, Number.isFinite(damage) ? damage : 0);
  const s = Math.max(0, Number.isFinite(speed) ? speed : 0);       // m/s body velocity
  const h = Math.max(0, Number.isFinite(fallHeight) ? fallHeight : 0); // m
  return d * 0.55 + s * s * 0.16 + h * 6.5 + (wallSplat ? 9 : 0) + (floorSlam ? 7 : 0);
}
// Reference points: jab ~3.4, heavy ~10, launcher+fall ~30, dive/wall ~48.

export function createInfernoState() {
  return {
    heat: 0, // 0..100 global, shared, decays
    seg: Array.from({ length: INFERNO_TUNING.segments }, () => ({ burst: 0, vel: 0 })),
    wind: 0, // -1..1 lateral lean from fighter movement/shockwave
  };
}

/* Feed an impact into the nearest segment(s): local burst spike
   (bigger impact = taller spike, neighbours catch a share) plus
   a smaller global heat rise. Returns new state (pure). */
export function infernoImpact(state, impact, segment = 0) {
  const e = impactEnergy(impact);
  const n = INFERNO_TUNING.segments;
  const idx = ((segment % n) + n) % n;
  const seg = state.seg.map((s, i) => {
    const dist = Math.min(Math.abs(i - idx), n - Math.abs(i - idx));
    const share = dist === 0 ? 1 : dist === 1 ? 0.38 : dist === 2 ? 0.12 : 0;
    return share ? { burst: s.burst, vel: s.vel + e * 0.055 * share } : { ...s };
  });
  return {
    heat: Math.min(100, state.heat + e * INFERNO_TUNING.heatGain * 0.32),
    seg,
    wind: Math.max(-1, Math.min(1, state.wind + (impact?.windPush ?? 0))),
  };
}

/* Per-frame step: heat cools, each segment's burst springs back
   with overshoot (flame surges, dips, settles — not a lerp),
   wind relaxes to 0. dt clamped for stability. */
export function infernoStep(state, dt) {
  const step = Math.min(Math.max(dt || 0, 0), 1 / 30);
  const { burstStiffness: k, burstDecay: c } = INFERNO_TUNING;
  return {
    heat: Math.max(0, state.heat - INFERNO_TUNING.heatDecayPerSec * step),
    seg: state.seg.map((s) => {
      const vel = s.vel + (-k * s.burst - c * s.vel) * step;
      return { burst: Math.max(0, s.burst + vel * step), vel };
    }),
    wind: state.wind * Math.max(0, 1 - 2.4 * step),
  };
}

/* Flame height for one segment: sqrt heat curve (early heat
   shows fast, late heat saturates) + local burst spike. */
export function segmentFlameHeight(state, segment = 0) {
  const n = INFERNO_TUNING.segments;
  const s = state.seg[((segment % n) + n) % n] ?? { burst: 0 };
  const heatPart = Math.sqrt(Math.max(0, Math.min(100, state.heat)) / 100) * 1.55;
  return Math.min(INFERNO_TUNING.maxHeight, INFERNO_TUNING.baseHeight + heatPart + s.burst);
}

/* Renderer contract — better fire visual/physics, numbers only:
   layered shader wall + instanced particles + sparks + light.
   All scale with the SAME height so visual == gameplay truth. */
export function flameVisualParams(state, segment = 0) {
  const h = segmentFlameHeight(state, segment);
  const t = (h - INFERNO_TUNING.baseHeight) / (INFERNO_TUNING.maxHeight - INFERNO_TUNING.baseHeight);
  return Object.freeze({
    height: h,
    particleRate: Math.round(140 + 900 * t),       // instanced billboards/s/segment
    particleRiseSpeed: 1.6 + 3.4 * t,              // buoyancy, m/s
    curlStrength: 0.35 + 1.15 * t,                 // noise curl turbulence
    sparkRate: Math.round(4 + 70 * t * t),         // embers, burst-weighted
    lightIntensity: 0.7 + 2.6 * t,                 // flicker applied renderer-side
    lightColorTempK: Math.round(1800 + 1400 * t),  // deep orange -> bright yellow-white core
    smokeRate: Math.round(10 + 55 * t),
    heatHaze: 0.15 + 0.85 * t,                     // post-process strength
    windLean: state.wind * (0.25 + 0.75 * t),      // flame bends with shockwave/movement
    coreWhite: Math.min(1, t * 1.25),              // white-hot core only when truly roaring
  });
}

/* Tekken inputs only — no new buttons, no wrestling scheme.
   - Existing moves feed fire automatically via impactEnergy.
   - Near flame, 1+2 (Tekken throw pair) = shove/throw toward
     flame; direction picks the throw-break button, exactly like
     a Tekken throw: defender breaks with 1 / 2 / 1+2 in window.
   - f+1+2 / b+1+2 = directional flame throw variants.
   - Wall splat / launcher into flame zone = automatic burst +
     burn, no input needed (Tekken stage-hazard behaviour).
   - b,b backdash out of burn radius is the escape — movement,
     not a minigame mash. */
export const INFERNO_INPUTS = Object.freeze({
  flameThrow: '1+2 (near flame)', flameThrowFwd: 'f+1+2', flameThrowBack: 'b+1+2',
  throwBreak: '1 / 2 / 1+2 matching direction (Tekken throw-break)',
  escape: 'b,b backdash / sidestep u or d out of burn radius',
  feedFire: 'any hit — impact size sets flame size',
});
export function flameThrowBreak(input, direction) {
  const want = { neutral: '1+2', fwd: '2', back: '1' }[direction] ?? '1+2';
  return input === want;
}

/* Round end: thrown/shoved THROUGH a segment that is actually
   roaring (height + heat gates), and the throw was not broken.
   Below that: burn damage scaled by height, fight continues.
   Normal Tekken KO by HP always still applies. */
export function infernoOutcome(state, { segment = 0, thrownThrough = false, throwBroken = false, distToFlame = 99 } = {}) {
  const h = segmentFlameHeight(state, segment);
  if (thrownThrough && !throwBroken && h >= INFERNO_TUNING.hazardHeight && state.heat >= INFERNO_TUNING.hazardHeat) {
    return { kind: 'hazard-ko', height: h };
  }
  if (distToFlame <= INFERNO_TUNING.burnRadius) {
    const t = Math.max(0, (h - INFERNO_TUNING.baseHeight) / (INFERNO_TUNING.maxHeight - INFERNO_TUNING.baseHeight));
    return { kind: 'burn', dps: INFERNO_TUNING.burnDpsAtMax * t, height: h };
  }
  return { kind: 'none', height: h };
}
