// Rin ooze: throat origin + biological interval pacing + measured
// slime/ooze rheology. Owner-locked idle: Kunimitsu stance + mouth
// opens/closes + head tilt; ooze pulses sync to mouth-open.
// Approved base byte-identical; ooze is runtime sim, never baked.
// Parameters are the held industry presets (liquid-hq.js DFSPH /
// SPlisHSPlasH + ooze-collision-v2.js Bingham/wetting), not guesses:
// blackOoze density 1400 kg/m3, viscosity 8.0 Pa.s (8000x water,
// honey-class), surface tension 0.9, tauY 180 Pa Bingham yield,
// contact angle 55deg advancing / 18deg receding, hysteresis 0.85.
// — Muse Cape
export const RIN_IDLE = Object.freeze({
  clip: 'rin_idle', // kunimitsu_stance body + creepy_smile layer
  bodyClip: 'kunimitsu_stance', faceClip: 'creepy_smile',
  mouthOpensCloses: true, headTilts: true,
});
export const OOZE_RHEOLOGY = Object.freeze({
  densityKgM3: 1400, viscosityPaS: 8.0, surfaceTension: 0.9,
  binghamYieldPa: 180, contactAngleAdvDeg: 55, contactAngleRecDeg: 18,
  wettingHysteresis: 0.85, adhesion: 0.65,
  // per-surface traction (1/s tangential damping): enamel slides,
  // tongue/cavity stick-creep, lips cling, skin creeps/drips
  tractionPerSec: Object.freeze({ teeth: 2.5, tongue: 5, cavity: 6, lip: 6, skin: 7 }),
});
// Measured from locked GLB (game frame x=span y=up z=front, scale 2):
// oral bag z -0.104..0.128, tongue z 0.028..0.097 y 0.566..0.601,
// uvula z 0.032..0.048 y 0.628..0.648. Emitter sits in the throat
// BEHIND the tongue rear, below the uvula — never in front of teeth
// (old faucet emitter z=0.190 was 62mm in front of the bag front).
export const THROAT_EMITTER = Object.freeze({
  positionGame: Object.freeze([0, 0.632, -0.055]),
  spreadGame: Object.freeze([0.020, 0.010, 0.008]),
  initialVelocityGame: Object.freeze([0, -0.005, 0.115]), // wells up, no jet
  cavityPressureAccel: 2.2, // m/s2, only while z<0.04 inside cavity
});
// Biological interval pacing: low continuous seep + pulses synced to
// mouth-open/head-tilt + occasional overflow drip. Escalation hook
// scales rate for activation (fight/creepy states).
export const OOZE_PACING = Object.freeze({
  seepRatePerSec: 45,          // low continuous anatomical seep
  pulseRatePerSec: 280,         // during mouth-open pulse window
  pulseJawThreshold: 0.55,     // jaw openness 0..1 that triggers pulse
  pulseCooldownSec: 1.1,
  overflowEverySec: 6.5,       // occasional overflow drip burst
  overflowBurst: 26,
  tiers: Object.freeze({       // flow-rate tiers (multiplier)
    seep: 0.35, idle: 1.0, pulse: 2.6, overflow: 4.0, activated: 7.0,
  }),
});
export function oozeEmissionRate({ jawOpen = 0, headTilt = 0, t = 0,
    escalation = 0, pacing = OOZE_PACING } = {}) {
  const pulse = jawOpen >= pacing.pulseJawThreshold;
  const overflow = (t % pacing.overflowEverySec) < 0.35 && jawOpen > 0.3;
  let rate = pacing.seepRatePerSec;
  let tier = 'seep';
  if (pulse) { rate = pacing.pulseRatePerSec * (0.7 + 0.6 * Math.min(1, Math.abs(headTilt))); tier = 'pulse'; }
  if (overflow) { rate = Math.max(rate, pacing.overflowBurst / 0.35); tier = 'overflow'; }
  if (escalation > 0) { rate *= 1 + escalation * (pacing.tiers.activated - 1); tier = 'activated'; }
  return { ratePerSec: rate, tier, pulse, overflow };
}
// Spill route (owner fix PR2103): mouth SDF is unsigned, so analytic
// oral-bag containment seals under-jaw leak; ooze exits ONLY over
// lower teeth sill (z~0.085) through lower-lip gate z>=0.118.
export const OOZE_SPILL = Object.freeze({
  teethSillZ: 0.085, lipGateZ: 0.124, lipGateY: Object.freeze([0.575, 0.675]),  // owner: exit forward, higher, under top teeth over bottom teeth/lips,
  cavityFloorY: 0.560, underJawSealed: true,
});
// Gravity-dominant detach: unconditional SDF projection+adhesion made
// ooze slide 45deg down slanted thigh like a slide. Tangential creep
// only while adhesion/Bingham yield holds film; on steep skin
// (normal_y < 0.25) below chest it detaches and falls vertical.
export const OOZE_DETACH = Object.freeze({
  detachNormalYBelow: 0.25, detachBelowY: 0.05,
  tangentialVelocityShed: 0.85, fallDragPerSec: 3.0,
  gravityDominant: true,
});
export function oozeDetaches({ normalY = 1, y = 1 } = {}) {
  return y < OOZE_DETACH.detachBelowY && normalY < OOZE_DETACH.detachNormalYBelow;
}
// — Muse Cape

// Stream fix (owner: PR2105 one blob + black spot under chin/neck;
// PR2103 above-waist stream was GOOD, only below-waist diagonal needed
// change). Above-waist rates/friction restored to PR2103; kept only
// spill gate, below-waist gravity detach, chin/face/mouth SDF catch.
// Spot root cause: interior reservoir density rendered outside oral
// bag (fat kernel R0.070/iso1.65, chin_neck contacts only 9 in 2105 =
// interior mesh, not exterior ooze). Fix: render exterior stream +
// lip layer only, interior density masked to bag, thin kernel.
export const OOZE_STREAM = Object.freeze({
  kernelRadiusM: 0.034, iso: 1.35, renderExteriorOnly: true,
  interiorMaskedToOralBag: true, floorPoolMeshed: false,
  aboveWaistRestoredFromPR2103: true,
  adhesionAboveWaist: 2.6, adhesionBelowWaist: 0.55,
  spillMaxPerStep: 2, exitForwardVelocity: 0.06, exitDownVelocity: -0.10,
  worldVerticalRender: true, // single translation to posed mouth, no region rotation diagonal
});
// — Muse Cape
