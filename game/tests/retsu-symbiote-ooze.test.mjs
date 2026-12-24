import assert from 'node:assert';
import { RETSU_SYMBIOTE_PRESET as p, filmCreepVelocity, dropDetaches,
  isExcludedZone, strandNeckRadius } from '../js/retsu-symbiote-ooze.js';
assert.equal(p.bakedIntoModel, false);
assert.equal(isExcludedZone('eyeFlames'), true);
assert.ok(p.beadDensityScale <= 0.1 && p.flowScale > 1);
assert.equal(p.coating, 'thin-film-rivulets-strands');
assert.ok(strandNeckRadius({ fallM: 0 }) > strandNeckRadius({ fallM: 0.07 }));
assert.equal(strandNeckRadius({ fallM: 1 }), 0);
const v = filmCreepVelocity([0, 0, 1]); assert.ok(v[1] < 0 && Math.abs(v[2]) < 1e-9);
assert.equal(dropDetaches({ mass: 0.9, normalY: 0.2 }), true);
assert.equal(dropDetaches({ mass: 0.9, normalY: 0.9 }), false);
console.log('retsu-symbiote-ooze PASS');
// — Muse Cape
