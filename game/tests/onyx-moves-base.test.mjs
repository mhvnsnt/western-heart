import fs from 'node:fs';
const reg = JSON.parse(fs.readFileSync(new URL('../data/onyx-moves-base-20261226.json', import.meta.url)));
const src = JSON.parse(fs.readFileSync(new URL('../../assets/movesets/bf-onyx.json', import.meta.url)));
const moves = Object.values(src.moves);
const checks = [
  src.fighter === 'bf-onyx',
  src.tekken_base === reg.tekkenBaseLabel,
  src.donor === reg.actualAnimDonor,
  src.proxy === true,
  moves.length === reg.moves,
  moves.filter(m => m.anim_ref).length === reg.movesWithAnimRef,
  moves.every(m => m.donor === 'ur-char056'),
  (src.strings || []).length === reg.strings,
  (src.specials || []).length === reg.specials,
];
if (checks.some(c => !c)) { console.error('onyx-moves-base FAIL', checks); process.exit(1); }
console.log(`onyx-moves-base PASS moves=${moves.length} donor=${src.donor} tekkenBaseLabel=${src.tekken_base} proxy=true`);
