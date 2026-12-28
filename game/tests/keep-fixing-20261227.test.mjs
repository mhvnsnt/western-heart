import fs from 'node:fs';
const reg = JSON.parse(fs.readFileSync(new URL('../data/keep-fixing-20261227.json', import.meta.url)));
const assert = (c, m) => { if (!c) { console.error('FAIL', m); process.exit(1); } };
assert(reg.denominator === 84, 'denominator 84');
assert(reg.provenCleanBefore === 19 && reg.provenCleanAfter === 19, 'clean count unmoved without gate');
const covered = Object.values(reg.lanes).flatMap(l => l.fighters);
assert(covered.length === 65 && new Set(covered).size === 65, '65 non-clean covered once');
assert(reg.fixedGlbs === 20, '20 fixed GLBs');
console.log('keep-fixing PASS fighters=84 proven=19/84 covered=65 fixedGlbs=20');
