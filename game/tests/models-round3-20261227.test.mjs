import fs from 'node:fs';
const reg = JSON.parse(fs.readFileSync(new URL('../data/models-round3-20261227.json', import.meta.url)));
const assert = (c, m) => { if (!c) { console.error('FAIL', m); process.exit(1); } };
assert(reg.denominator === 84 && reg.provenCleanAfter === 19, 'clean 19/84 unmoved without gate');
assert(reg.candidates === 20 && reg.ceiling === 39 && reg.failedUnchanged === 45 && reg.coveredBy2238 === 65, 'denominators');
assert(reg.fixedGlbs.length === 5, '5 fixed GLBs');
assert(reg.rejected.length === 1 && reg.rejected[0].id === 'bf-bannon', 'bannon rejected explicit');
for (const [id, f] of Object.entries(reg.fighters)) {
  assert(f.scoreAfter < f.scoreBefore, id + ' score improved');
  assert(f.guardTris15After < f.guardTris15Before, id + ' guard improved');
  assert(f.stanceTris15After < f.stanceTris15Before, id + ' stance improved');
  assert(f.bleedAfter === 0, id + ' incompatible bleed zeroed');
  assert(f.shaBefore !== f.shaAfter, id + ' changed');
}
console.log('models-round3 PASS fighters=84 proven=19/84 fixedGlbs=5 rejected=1');
