import assert from 'node:assert';import fs from 'node:fs';
const m=JSON.parse(fs.readFileSync(new URL('../../roster/rin/source/rin-kunimitsu-manifest.json',import.meta.url)));
assert.equal(m.skeleton.knmBones,21);assert.ok(m.skeleton.totalJoints>=65);
assert.equal(m.collision.boneCapsules,m.skeleton.totalJoints);
assert.ok(m.collision.selfCollisionPairs>2000);
assert.ok(m.clipsInGlb.includes('kunimitsu_stance'));
assert.ok(m.dataPieces.length>=10);
console.log('rin-kunimitsu PASS joints',m.skeleton.totalJoints,'pairs',m.collision.selfCollisionPairs);
