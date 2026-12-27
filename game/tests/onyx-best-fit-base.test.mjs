import fs from 'node:fs';
const reg = JSON.parse(fs.readFileSync(new URL('../data/onyx-eliza-lock-20261226.json', import.meta.url)));
const bf = JSON.parse(fs.readFileSync(new URL('../data/onyx-best-fit-base-20261226.json', import.meta.url)));
const onyx = JSON.parse(fs.readFileSync(new URL('../assets/movesets/bf-onyx.json', import.meta.url)));
const eliza = JSON.parse(fs.readFileSync(new URL('../assets/movesets/t7-eliza.json', import.meta.url)));
const idx = JSON.parse(fs.readFileSync(new URL('../assets/movesets/index.json', import.meta.url)));
const t3 = fs.readFileSync(new URL('../js/t3anims.js', import.meta.url), 'utf8');
const roster = fs.readFileSync(new URL('../js/roster-full.js', import.meta.url), 'utf8');
const moves = Object.values(onyx.moves);
const checks = [
  reg.status === 'owner-locked', bf.status === 'owner-locked-eliza', bf.ownerPickOwed === false,
  onyx.tekken_base === 'Eliza', onyx.proxy === false, !JSON.stringify(onyx.tekken_base).includes('bryan'),
  moves.length === 87, Object.values(eliza.moves).length === 87,
  moves.filter(m => m.anim_ref).length === 35,
  moves.filter(m => m.clip_status === 'UNMAPPED').length === 52,
  Object.keys(onyx.signature_moves).length === 11,
  idx.fighters['bf-onyx'].tekken_base === 'Eliza', idx.fighters['bf-onyx'].moves === 87,
  t3.includes("'bf-onyx': { bank: 'bryan', dir: 'assets/anim/t7/elz/' }"),
  t3.includes("elz: { host: 'bf-onyx', kind: 'primary'"),
  roster.includes("id: 'bf-onyx'") && roster.includes("base: 'Eliza'"),
  reg.attires.appliesToAll === true,
];
if (checks.some(c => !c)) { console.error('onyx-eliza-lock FAIL', checks); process.exit(1); }
console.log('onyx-best-fit-base PASS locked=eliza base=eliza rows=87 wired=35 unmapped=52 attires=all');
