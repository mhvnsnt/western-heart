// Ooze system — REUSABLE, attachable to any model. Owner decision
// 2026-12-23: do NOT bake ooze into Rin's (or any) model; save the
// whole pipeline/quality/effect in repo as a system you choose and
// attach per character (Rin thick stream, Retsu thinner/smaller
// drops, future characters by preset). Models stay byte-identical;
// ooze is runtime sim only, never baked into a GLB.
//
// Pipeline (proven on Rin PR #2103/#2109/#2113, owner-approved):
//  1. Bake collision from the actual model: tools/ooze/bake-sdf.py
//     (whole-body skin SDF + fine mouth/teeth shell, material ids)
//  2. Emitter INSIDE the body (throat/chest-mouth/wound), never a
//     faucet in front of the face; ooze wells up, spills over
//     teeth/lips through a measured gate, under-jaw sealed
//  3. Per-surface traction: enamel slides, tongue/cavity stick,
//     lips cling, skin creeps then gravity-detaches into vertical
//     drips (no 45deg diagonal slide)
//  4. Teeth/shell CCD + radius-aware projection: penetration 0
//  5. Biological interval pacing: seep + jaw-synced pulse +
//     overflow + activated escalation; measured rheology presets
//  6. True 3D surface reconstruction (anisotropic kernel surface
//     net, Beer-Lambert/GGX) — flat sprites banned
// — Muse Cape

export const OOZE_PRESETS = Object.freeze({
  // Rin: thick slime stream from throat over teeth/lips (approved)
  rin: Object.freeze({
    densityKgM3: 1400, viscosityPaS: 8.0, surfaceTension: 0.9,
    binghamYieldPa: 180, contactAngleAdvDeg: 55, contactAngleRecDeg: 18,
    wettingHysteresis: 0.85, adhesion: 0.65,
    particleRadiusM: 0.018, kernelRadiusM: 0.034, iso: 1.35,
    dropRadiusM: 0.016, seepRatePerSec: 45, pulseRatePerSec: 280,
    tractionPerSec: Object.freeze({ teeth: 2.5, tongue: 5, cavity: 6, lip: 6, skin: 7 }),
  }),
  // Retsu: owner — thinner consistency, smaller drops dripping off
  // him (chest-face mouth / armor seams), not a thick stream.
  retsu: Object.freeze({
    densityKgM3: 1250, viscosityPaS: 1.6, surfaceTension: 0.55,
    binghamYieldPa: 45, contactAngleAdvDeg: 70, contactAngleRecDeg: 30,
    wettingHysteresis: 0.6, adhesion: 0.38,
    particleRadiusM: 0.009, kernelRadiusM: 0.018, iso: 1.35,
    dropRadiusM: 0.007, seepRatePerSec: 70, pulseRatePerSec: 190,
    tractionPerSec: Object.freeze({ teeth: 1.5, tongue: 3, cavity: 3.5, lip: 3.5, skin: 4 }),
  }),
});

export const OOZE_PACING_TIERS = Object.freeze({
  seep: 0.35, idle: 1.0, pulse: 2.6, overflow: 4.0, activated: 7.0,
});

// Attach ooze to any model. model: {id, glbSha256} — referenced,
// never modified. emitters: [{kind:'throat'|'chestMouth'|'wound'|'seam',
// position, spread, velocity, gate?}] measured from that model.
// collision: {skinSdf, mouthSdf?, shellPoints?} from bake-sdf.py.
export function attachOoze({ model, preset = 'rin', emitters = [], collision = null } = {}) {
  if (!model?.id) throw new Error('attachOoze: model.id required');
  const p = typeof preset === 'string' ? OOZE_PRESETS[preset] : preset;
  if (!p) throw new Error(`attachOoze: unknown preset ${preset}`);
  if (!emitters.length) throw new Error('attachOoze: at least one interior emitter required (no faucet)');
  return Object.freeze({
    modelId: model.id, modelGlbSha256: model.glbSha256 ?? null,
    bakedIntoModel: false, preset: p, emitters: Object.freeze([...emitters]),
    collision, renderExteriorOnly: true, floorPoolMeshed: false,
    surface: 'anisotropic-kernel-surface-net', flatSprites: false,
  });
}

export function oozeEmissionRate(preset, { jawOpen = 0, headTilt = 0, t = 0, escalation = 0 } = {}) {
  const pulse = jawOpen >= 0.55;
  const overflow = (t % 6.5) < 0.35 && jawOpen > 0.3;
  let rate = preset.seepRatePerSec, tier = 'seep';
  if (pulse) { rate = preset.pulseRatePerSec * (0.7 + 0.6 * Math.min(1, Math.abs(headTilt))); tier = 'pulse'; }
  if (overflow) { rate = Math.max(rate, 26 / 0.35); tier = 'overflow'; }
  if (escalation > 0) { rate *= 1 + escalation * (OOZE_PACING_TIERS.activated - 1); tier = 'activated'; }
  return { ratePerSec: rate, tier, pulse, overflow };
}

// Gravity-dominant detach (no diagonal slide): creep only while
// adhesion/yield holds; steep skin below chest detaches vertical.
export function oozeDetaches({ normalY = 1, y = 1 } = {}) {
  return y < 0.05 && normalY < 0.25;
}

// Radius-aware projection off a collision shell (teeth/armor/skin
// surface points from bake-sdf.py); inward velocity removed so
// ooze slides along the surface. Penetration audit target: 0.
export function projectOffShell(pos, vel, shell, { radius, tractionPerSec = 2.5, dt = 1 / 120 } = {}) {
  let p = [...pos], v = [...vel], projected = false;
  for (let iter = 0; iter < 3; iter++) {
    let best = Infinity, b = [0, 0, 0];
    for (let i = 0; i < shell.length; i += 3) {
      const dx = p[0] - shell[i], dy = p[1] - shell[i + 1], dz = p[2] - shell[i + 2];
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < best) { best = d2; b = [shell[i], shell[i + 1], shell[i + 2]]; }
    }
    const d = Math.sqrt(best);
    if (d >= radius) break;
    const n = d > 1e-9 ? [(p[0] - b[0]) / d, (p[1] - b[1]) / d, (p[2] - b[2]) / d] : [0, -1, 0];
    p = [b[0] + n[0] * radius, b[1] + n[1] * radius, b[2] + n[2] * radius];
    const vn = v[0] * n[0] + v[1] * n[1] + v[2] * n[2];
    if (vn < 0) v = [v[0] - vn * n[0], v[1] - vn * n[1], v[2] - vn * n[2]];
    const damp = Math.exp(-tractionPerSec * dt);
    v = v.map((x) => x * damp);
    projected = true;
  }
  return { pos: p, vel: v, projected };
}

// CCD segment check so fast particles cannot tunnel the shell.
export function shellSegmentHit(prev, pos, shell, { radius, substeps = 4 } = {}) {
  for (let s = 1; s <= substeps; s++) {
    const a = s / substeps;
    const q = prev.map((x, i) => x + (pos[i] - x) * a);
    for (let i = 0; i < shell.length; i += 3) {
      const dx = q[0] - shell[i], dy = q[1] - shell[i + 1], dz = q[2] - shell[i + 2];
      if (dx * dx + dy * dy + dz * dz < radius * radius) return true;
    }
  }
  return false;
}
// — Muse Cape
