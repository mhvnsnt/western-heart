import { readFileSync } from 'node:fs';
import assert from 'node:assert';
const d = JSON.parse(readFileSync(new URL('../data/held-batch-20261226.json', import.meta.url)));
assert.equal(d.routes.length, 7);
assert.equal(d.generic_fallback_banned, true);
for (const r of d.routes) { assert.ok(r.unmapped_explicit !== undefined, r.id); assert.equal(r.proven_in_engine, 0, r.id); }
const by = Object.fromEntries(d.routes.map(r => [r.id, r]));
assert.equal(by['t7-ttt2-t3'].held_verified.t7_anim_refs, 5012);
assert.equal(by['defjam-orl-ord'].held_verified.orl_ord_files_on_main, 0);
assert.equal(by['samsho-kusaregedo-burger'].wired_refs, 48);
console.log('held-batch-20261226 PASS routes 7 proven 0');
