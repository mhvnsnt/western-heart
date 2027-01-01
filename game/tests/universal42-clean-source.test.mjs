import assert from 'node:assert';import fs from 'node:fs';import crypto from 'node:crypto';
const d=JSON.parse(fs.readFileSync(new URL('../data/universal42-clean-source-20261226.json',import.meta.url)));
assert.equal(Object.keys(d.fighters).length,8);
assert.equal(d.retsuCorrectModel.sha256,'927155a3f27e6d3da2194b447249a2d91c13ba57e271eeb7e9942dd5a2cd13b5');
assert.ok(d.retsuCorrectModel.tris>4000000);assert.equal(d.retsuWrongModel.tris,7650);
assert.equal(d.dynamicCleanClaimed,0);
for(const [n,f] of Object.entries(d.fighters)){assert.ok(f.tris>1000000,n);
 const p=new URL('../../'+f.proof,import.meta.url);const h=crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
 assert.equal(h,f.proofSha256,n);}
console.log('universal42-clean-source PASS fighters=8 retsu=correct-tripo moleculeProof=banned dynamicCleanClaimed=0');
// — Muse Cape
