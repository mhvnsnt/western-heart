import assert from 'node:assert';
import { collideMouthParticle, substepsFor, OOZE_PARTICLE_RADIUS } from '../game/js/ooze-3d-mouth.js';

// radius-aware: centre at surface pushed out to full radius (no half-clip)
let p = [0, 0, 0], v = [0, -1, 0];
const hit = collideMouthParticle(p, v, () => ({ dist: 0, grad: [0, 0, 1], material: 0 }));
assert.equal(hit, 'teeth');
assert.ok(Math.abs(p[2] - OOZE_PARTICLE_RADIUS) < 1e-9);
// teeth slide: tangential velocity ~preserved; cavity sticks: damped hard
let p2 = [0,0,0], v2 = [1, 0, -0.5];
collideMouthParticle(p2, v2, () => ({ dist: 0.002, grad: [0,0,1], material: 2 }));
assert.ok(v2[0] < 0.9 && v2[2] === 0, 'cavity sticks, inward killed');
let p3 = [0,0,0], v3 = [1, 0, -0.5];
collideMouthParticle(p3, v3, () => ({ dist: 0.002, grad: [0,0,1], material: 0 }));
assert.ok(v3[0] > 0.99, 'enamel slides');
// no contact beyond radius
assert.equal(collideMouthParticle([0,0,0], [0,0,0], () => ({ dist: 0.02, grad: [0,0,1], material: 1 })), null);
// CFL substeps
assert.equal(substepsFor(1.1, 1/240), 2);
assert.equal(substepsFor(0.1, 1/240), 1);
console.log('ooze-3d-mouth PASS');
