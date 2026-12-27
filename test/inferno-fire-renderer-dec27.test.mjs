import assert from 'node:assert';
import { FIRE_TIERS, FIRE_DRAW_CALLS, fireTier, trenchPoint } from '../game/js/inferno-fire-renderer.js';
// tiers: optimized budgets, monotonic
assert.ok(FIRE_TIERS.high.flames > FIRE_TIERS.mid.flames && FIRE_TIERS.mid.flames > FIRE_TIERS.low.flames);
assert.ok(FIRE_TIERS.high.flames <= 360 && FIRE_TIERS.low.embers <= 400);
assert.equal(FIRE_DRAW_CALLS, 6);
assert.equal(fireTier(false), 'high'); assert.equal(fireTier(true, 2), 'mid'); assert.equal(fireTier(true, 1), 'low');
// trench perimeter: 16 segments tile the square, corners meet
for (let s = 0; s < 16; s++) {
  const [x, z] = trenchPoint(5, s, 0);
  assert.ok(Math.abs(Math.abs(x) - 5) < 1e-9 || Math.abs(Math.abs(z) - 5) < 1e-9, `seg ${s} on trench`);
}
assert.deepEqual(trenchPoint(5, 0, 0), [-5, 5]);
assert.deepEqual(trenchPoint(5, 4, 0), [5, 5]);
console.log('inferno-fire-renderer PASS');
