import { readFileSync } from 'node:fs';
import assert from 'node:assert';
const d = JSON.parse(readFileSync(new URL('../data/rin-story.json', import.meta.url)));
assert.equal(d.chapters.length, 11);
assert.deepEqual(d.chapters.slice(1, 4).map(c => c.soul), ['byou', 'tou', 'sha']);
assert.equal(d.magatamas.length, 5);
assert.ok(d.magatamas.every(m => m.arenaExists));
assert.equal(d.modesAudited.length, 12);
const ship = d.arenas.find(a => a.key === 'pirate-ship');
assert.equal(ship.roundStates.length, 3);
assert.ok(ship.roundStates[2].state.includes('kraken'));
for (const k of ['liminal-chamber', 'underwater-atlantis', 'amazon-jungle', 'jellybean-hell-aqualife', 'inferno-hellscape'])
  assert.ok(d.arenas.some(a => a.key === k), k);
console.log('rin-story PASS');
