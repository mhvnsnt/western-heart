// Star fully Christie + Kuma/Panda canon + Samura1 Jack-7 (2026-12-23) — Muse Cape
import assert from 'node:assert'; import fs from 'node:fs';
const fighter = fs.readFileSync(new URL('../js/fighter.js', import.meta.url), 'utf8');
const t3 = fs.readFileSync(new URL('../js/t3anims.js', import.meta.url), 'utf8');
assert.match(fighter, /star: 'christie'/); assert.doesNotMatch(fighter, /star: 'eddy'/);
assert.match(fighter, /gashadokuro: 't7_kuma', aotsuki: 't7_panda'/);
assert.match(fighter, /samura1: 't7_jack7'/);
assert.doesNotMatch(t3, /star: \{ bank: 'eddy'/);
assert.match(t3, /panda: 't7_panda', christie: 'christie'/);
for (const s of ['t3_neutral','t3_medium','t3_grab']) {
  const c = JSON.parse(fs.readFileSync(new URL(`../assets/anim/t3/christie/${s}.json`, import.meta.url)));
  assert.equal(c.character, 'CHRISTIE'); assert.ok(c.root_t.length > 10);
}
for (const b of ['t7_kuma','t7_panda']) {
  const c = JSON.parse(fs.readFileSync(new URL(`../assets/anim/t3/${b}/t3_grab.json`, import.meta.url)));
  assert.equal(c.t7_source.move, 'ThrmvLB2_00');
}
const idx = JSON.parse(fs.readFileSync(new URL('../assets/movesets/index.json', import.meta.url)));
assert.equal(idx.fighters.star.anim_bank, 'christie');
assert.equal(idx.fighters.gashadokuro.anim_bank, 't7_kuma');
assert.equal(idx.fighters.aotsuki.anim_bank, 't7_panda');
assert.equal(idx.fighters.samura1.tekken_base, 'Jack-7');
console.log('star-christie PASS');
