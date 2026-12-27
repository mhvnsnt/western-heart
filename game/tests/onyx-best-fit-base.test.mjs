import fs from 'node:fs';
const reg = JSON.parse(fs.readFileSync(new URL('../data/onyx-best-fit-base-20261226.json', import.meta.url)));
const onyx = JSON.parse(fs.readFileSync(new URL('../assets/movesets/bf-onyx.json', import.meta.url)));
const eliza = JSON.parse(fs.readFileSync(new URL('../assets/movesets/t7-eliza.json', import.meta.url)));
const checks = [
  reg.status === 'recommendation-not-locked',
  reg.ownerPickOwed === true,
  reg.recommended.base === 'eliza',
  onyx.fighter === 'bf-onyx',
  onyx.tekken_base === reg.current.tekkenBaseLabel,
  onyx.donor === reg.current.actualAnimDonor,
  Object.values(onyx.moves).length === reg.current.moves,
  Object.values(eliza.moves).length === reg.recommended.heldMoves,
  reg.freeTekkenBases === 12,
  reg.heldT7Bases === 8,
];
if (checks.some(c => !c)) { console.error('onyx-best-fit-base FAIL', checks); process.exit(1); }
console.log(`onyx-best-fit-base PASS recommended=eliza heldMoves=${reg.recommended.heldMoves} locked=false`);
