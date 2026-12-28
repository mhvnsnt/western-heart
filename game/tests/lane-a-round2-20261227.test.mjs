import fs from 'node:fs';
const reg = JSON.parse(fs.readFileSync(new URL('../data/lane-a-round2-20261227.json', import.meta.url)));
const assert = (c, m) => { if (!c) { console.error('FAIL', m); process.exit(1); } };
assert(reg.denominator === 84 && reg.provenCleanAfter === 19, 'clean 19/84 unmoved without gate');
assert(reg.candidates === 20 && reg.ceiling === 39 && reg.coveredBy2238 === 65, 'denominators');
assert(reg.fixedGlbs.length === 5, '5 fixed GLBs');
for (const [id, f] of Object.entries(reg.fighters)) {
  assert(f.meanCrushAfter < f.meanCrushBefore, id + ' crush improved');
  assert(f.bindMaxDiff < 1e-5, id + ' bind unchanged');
  assert(f.shaBefore !== f.shaAfter, id + ' changed');
}
console.log('lane-a-round2 PASS fighters=84 proven=19/84 fixedGlbs=5');
