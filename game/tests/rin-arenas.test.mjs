import assert from 'node:assert';
import { RIN_ARENA_DEFS, RIN_ARENA_IDS } from '../js/rin-arenas-data.js';
assert.deepEqual(RIN_ARENA_IDS, ['rin-liminal-chamber', 'rin-atlantis', 'rin-amazon',
  'rin-pirate-kraken', 'rin-jellybean-hell', 'rin-inferno', 'rin-central-mountain']);
for (const d of RIN_ARENA_DEFS) {
  assert.equal(d.tier, 'RIN STORY'); assert.ok(d.lighting.sky && d.lighting.fog && d.lighting.rig.motes);
  assert.equal(d.dims.wallDistance, 8.4); assert.ok(d.builder.startsWith('rin'));
}
const pirate = RIN_ARENA_DEFS.find((d) => d.id === 'rin-pirate-kraken');
assert.equal(pirate.roundStates.length, 4);
assert.ok(pirate.roundStates[2].kraken > pirate.roundStates[1].kraken);
assert.equal(RIN_ARENA_DEFS.find((d) => d.id === 'rin-central-mountain').sharedHub, true);
console.log('rin-arenas PASS 7/7');
