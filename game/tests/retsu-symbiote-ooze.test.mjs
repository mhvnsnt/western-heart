import assert from 'node:assert';
import { RETSU_SYMBIOTE_PRESET as p, filmCreepVelocity, dropDetaches } from '../js/retsu-symbiote-ooze.js';
assert.equal(p.bakedIntoModel, false);
assert.equal(p.emergence, 'whole-surface-sweat');
assert.ok(p.filmThicknessMm[1] <= 2.2 && p.dropRadiusMm[1] >= 11);
const v = filmCreepVelocity([0, 0, 1]); assert.ok(v[1] < 0 && Math.abs(v[2]) < 1e-9);
assert.equal(dropDetaches({ mass: 0.9, normalY: 0.2 }), true);
assert.equal(dropDetaches({ mass: 0.9, normalY: 0.9 }), false);
console.log('retsu-symbiote-ooze PASS');
// — Muse Cape
