import assert from 'node:assert';
import { readFileSync, existsSync } from 'node:fs';
import { BAKED_MODELS, RIN_CARD_LOCK, bakedPartUrls } from '../js/baked-models.js';
import { getCardConfig } from '../js/select-cards.js';
// Rin approved base + Zui bake, owner perfect 2026-12-24.
assert.equal(BAKED_MODELS['rin-body'].approvedBase, true);
assert.equal(BAKED_MODELS['rin-body'].sha256, 'eb17f233411b971ca8ff92cc8266bd7884dd58caa839073f79e7d491445de0cc');
assert.equal(BAKED_MODELS['rin-body'].partCount, 30);
assert.equal(BAKED_MODELS['zui-attire1'].approvedBase, true);
assert.equal(BAKED_MODELS['zui-attire1'].partCount, 6);
assert.equal(bakedPartUrls('rin-body').length, 30);
assert.equal(bakedPartUrls('zui-attire1')[0], '../roster/zui/source/zui-baked.glb.part00');
assert.equal(bakedPartUrls('pantera'), null);
// Manifests agree with registry (hash gate).
for (const [id, path] of [['rin-body','../../roster/rin/source/rin-quality-manifest.json'],
                          ['zui-attire1','../../roster/zui/source/zui-quality-manifest.json']]) {
  const m = JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
  assert.equal(m.approvedBase, true, id);
  assert.equal(m.sourceSha256, BAKED_MODELS[id].sha256, id);
  assert.equal(m.parts.length, BAKED_MODELS[id].partCount, id);
  assert.equal(m.parts.reduce((a,p)=>a+p.bytes,0), BAKED_MODELS[id].bytes, id);
}
// Rin card: new zoom-head default exact, old v2 secondary alternate.
const card = getCardConfig('rin');
assert.equal(card.portrait, RIN_CARD_LOCK.defaultPortrait);
assert.equal(card.alternatePortrait, RIN_CARD_LOCK.alternatePortrait);
assert.match(card.alternateLabel, /secondary alternate/);
assert.equal(RIN_CARD_LOCK.defaultSha256, 'b0f20e20e2bf30ec6e5a2ff69dd8ed98c791141c4124e71335068768988c0076');
console.log('baked-models PASS rin+zui approved bases, rin card default+alternate');
