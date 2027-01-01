import assert from 'node:assert';
import {readFileSync, existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
const reg=JSON.parse(readFileSync(new URL('../data/echo-onyx-reconcile-20261226.json',import.meta.url),'utf8'));
const sha=p=>createHash('sha256').update(readFileSync(new URL(p,import.meta.url))).digest('hex');
for(const [id,f] of Object.entries(reg.fighters)){
  assert.equal(sha('../../'+f.modelPath),f.modelSha256,id+' merged model hash drift');
  assert.equal(f.zeroCoreMass,0,id+' zero core mass');
}
for(const p of ['echo-2196-extreme.png','echo-2197-extreme.png','echo-merged-extreme.png','onyx-2196-extreme.png','onyx-2197-extreme.png','onyx-merged-extreme.png','reconcile-sheet.png'])
  assert.ok(existsSync(new URL('../../docs/proof/echo-onyx-reconcile/'+p,import.meta.url)),p+' proof missing');
assert.equal(reg.supersedesPr,2196); assert.equal(reg.dynamicCleanClaimed,0);
console.log('echo-onyx-reconcile PASS fighters=2 supersedes=2196');
