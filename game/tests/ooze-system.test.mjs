import assert from 'node:assert';
import { OOZE_PRESETS, attachOoze, oozeEmissionRate, oozeDetaches, projectOffShell, shellSegmentHit } from '../js/ooze-system.js';

// not baked, attachable to any model
const rin = attachOoze({ model: { id: 'rin', glbSha256: '7c463ee8' }, preset: 'rin',
  emitters: [{ kind: 'throat', position: [0, 0.632, -0.055] }] });
assert.equal(rin.bakedIntoModel, false);
const retsu = attachOoze({ model: { id: 'retsu' }, preset: 'retsu',
  emitters: [{ kind: 'chestMouth', position: [0, 1.1, 0.18] }] });
// Retsu thinner + smaller drops than Rin (owner)
assert.ok(OOZE_PRESETS.retsu.viscosityPaS < OOZE_PRESETS.rin.viscosityPaS);
assert.ok(OOZE_PRESETS.retsu.dropRadiusM < OOZE_PRESETS.rin.dropRadiusM);
assert.ok(OOZE_PRESETS.retsu.particleRadiusM < OOZE_PRESETS.rin.particleRadiusM);
assert.throws(() => attachOoze({ model: { id: 'x' }, emitters: [] })); // no faucet/none
// pacing tiers
assert.equal(oozeEmissionRate(OOZE_PRESETS.rin, {}).tier, 'seep');
assert.equal(oozeEmissionRate(OOZE_PRESETS.rin, { jawOpen: 0.9, t: 2 }).tier, 'pulse');
// detach only steep+low
assert.equal(oozeDetaches({ normalY: 0.1, y: 0 }), true);
assert.equal(oozeDetaches({ normalY: 0.9, y: 0 }), false);
// shell projection penetration 0 + CCD
const shell = new Float32Array([0, 0, 0, 0.05, 0, 0, -0.05, 0, 0]);
const r = projectOffShell([0, 0.004, 0], [0, -1, 0], shell, { radius: 0.018 });
assert.ok(Math.hypot(...r.pos) >= 0.0179 && r.projected);
assert.equal(shellSegmentHit([0, 0.1, 0], [0, -0.1, 0], shell, { radius: 0.018 }), true);
console.log('ooze-system PASS');
// — Muse Cape
