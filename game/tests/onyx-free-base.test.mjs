import fs from 'node:fs';
const reg = JSON.parse(fs.readFileSync(new URL('../data/onyx-free-base-20261226.json', import.meta.url)));
const src = JSON.parse(fs.readFileSync(new URL('../assets/movesets/bf-onyx.json', import.meta.url)));
const checks = [
  src.fighter === 'bf-onyx',
  src.brutal_fist_role === reg.archetype,
  Object.values(src.moves).length === reg.currentKit.moves,
  reg.freeBasesScored.length === 8,
  reg.freeBasesScored.includes(reg.assignedBase),
  reg.assignedBase !== reg.retiredLabel,
  reg.bryanSoleOwner === 'skull',
  reg.held.wiredToOnyx === 0,
  reg.status === 'proposal-awaiting-owner-lock',
];
if (checks.some(c => !c)) { console.error('onyx-free-base FAIL', checks); process.exit(1); }
console.log(`onyx-free-base PASS assigned=${reg.assignedBase} freeScored=8 currentMoves=11 wired=0 status=${reg.status}`);
