// Rin ooze top-teeth collision gate. — Muse Cape
import assert from 'node:assert';
import { OOZE_TEETH_COLLISION, projectOffTeeth, teethSegmentHit }
  from '../js/rin-ooze-teeth-collision.js';

// placement unchanged from PR2109 (owner liked it)
assert.equal(OOZE_TEETH_COLLISION.placementUnchangedFromPR2109, true);
assert.equal(OOZE_TEETH_COLLISION.lipGateZ, 0.124);
assert.deepEqual([...OOZE_TEETH_COLLISION.lipGateY], [0.575, 0.675]);

// synthetic top-teeth shell: arc of points at y=0.65, z=0.10
const shell = [];
for (let x = -0.12; x <= 0.12; x += 0.004) shell.push(x, 0.65, 0.10);
const S = new Float32Array(shell);

// particle inside teeth row -> projected to radius, penetration 0
const r1 = projectOffTeeth([0, 0.648, 0.102], [0, 0.2, 0.1], S);
const d1 = Math.hypot(r1.pos[0] - 0, r1.pos[1] - 0.65, r1.pos[2] - 0.10);
assert.ok(r1.projected && d1 >= OOZE_TEETH_COLLISION.particleRadiusM - 1e-6,
  `projected dist ${d1}`);
// inward velocity removed (enamel slide, no bounce into teeth):
// velocity component along shell->particle normal must be >= 0
const n1 = [(r1.pos[0]) / d1, (r1.pos[1] - 0.65) / d1, (r1.pos[2] - 0.10) / d1];
const vn1 = r1.vel[0] * n1[0] + r1.vel[1] * n1[1] + r1.vel[2] * n1[2];
assert.ok(vn1 >= -1e-6, `inward vel ${vn1}`);

// particle already clear -> untouched
const r2 = projectOffTeeth([0, 0.59, 0.124], [0, -0.1, 0.06], S);
assert.equal(r2.projected, false);
assert.deepEqual(r2.pos, [0, 0.59, 0.124]);

// CCD: fast segment through teeth row is caught even if endpoints clear
assert.equal(teethSegmentHit([0, 0.62, 0.10], [0, 0.68, 0.10], S), true);
assert.equal(teethSegmentHit([0, 0.59, 0.124], [0, 0.55, 0.13], S), false);

console.log('rin-ooze-teeth-collision PASS');
