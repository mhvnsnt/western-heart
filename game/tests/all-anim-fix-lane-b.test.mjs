// All-anim-fix lane B (2026-12-23): remaining proxy non-bf fighters bind
// own-base banks or explicit null -- never generic/proxy. Static source
// assertions (repo code is not imported/run by this test).
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const fighter = readFileSync(new URL('../js/fighter.js', import.meta.url), 'utf8');
const t3 = readFileSync(new URL('../js/t3anims.js', import.meta.url), 'utf8');
const reg = JSON.parse(readFileSync(new URL('../data/all-anim-fix-lane-b.json', import.meta.url), 'utf8'));

// Own banks registered + bound
assert.match(t3, /baek_doo_san: 'assets\/anim\/t3\/baek_doo_san\/'/);
assert.match(t3, /wang:\s+'assets\/anim\/t3\/wang\/'/);
assert.match(fighter, /'baek-master-white': 'baek_doo_san'/);
assert.match(fighter, /byou: 'wang'/);
// Star: Christie own slots active over capoeira kit
assert.match(fighter, /star: 'christie'/);
// Explicit null, no proxy, for source-motion-not-held fighters
for (const id of ['charger', 'kronos', 'deathfang', 'koreshi', 'cainelias', 'bannon', 'vainabel']) {
  assert.match(fighter, new RegExp(`\\b${id}: null`), `${id} must bind explicit null`);
}
assert.match(fighter, /'ryuji-rock': null/);
// DXMMII Mokujin mimicry, Jin/Steve excluded from pool
assert.match(fighter, /charId === 'dxmmii-patchwork'\) return mokujinMimicBank\(\)/);
const pool = fighter.match(/MOKUJIN_MIMIC_POOL = Object\.freeze\(\[([\s\S]*?)\]\)/)[1];
assert.ok(!/'jin'|'steve/.test(pool), 'mimic pool must exclude jin/steve');
assert.equal((pool.match(/'[a-z_]+'/g) || []).length, 24);
// Denominators registry covers exactly the 15 lane fighters
assert.equal(reg.fighters.length, 15);
assert.equal(reg.summary.lane_fighters, 15);
assert.equal(
  reg.summary.own_bank_bound_this_pr + reg.summary.own_slot_layered_this_pr +
  reg.summary.mimic_wired + reg.summary.explicit_null_no_generic +
  reg.summary.dependency_pr2035_t7_20of20, 15);
console.log('all-anim-fix-lane-b: ok (15 fighters, jin generic 0 in lane)');
