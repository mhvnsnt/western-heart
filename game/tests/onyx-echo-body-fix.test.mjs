import assert from 'node:assert';
import {readFileSync, existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
const reg = JSON.parse(readFileSync(new URL('../data/onyx-echo-body-fix-20261226.json', import.meta.url), 'utf8'));
const sha = p => createHash('sha256').update(readFileSync(new URL(p, import.meta.url))).digest('hex');
for (const [id, f] of Object.entries(reg.fighters)) {
  assert.equal(sha('../../' + f.modelPath), f.modelAfterSha256, id + ' model hash drift');
  assert.equal(sha('../assets/portraits/' + id + '.png'), f.cardAfterSha256, id + ' card hash drift');
  assert.ok(f.strainP95After < f.strainP95Before, id + ' strain not improved');
  assert.ok(f.edgesOver15After < f.edgesOver15Before, id + ' overstretched edges not reduced');
  assert.ok(existsSync(new URL('../../docs/proof/onyx-echo-body-fix/' + id + '-old-vs-new.png', import.meta.url)), id + ' proof missing');
}
assert.equal(reg.headWeightsMaxDiff, 0, 'head weights must stay exact');
assert.equal(reg.zeroCoreMassAfter, 0, 'core zero-mass must stay 0');
console.log('onyx-echo-body-fix PASS fighters=2 headDiff=0 strainImproved=true');
