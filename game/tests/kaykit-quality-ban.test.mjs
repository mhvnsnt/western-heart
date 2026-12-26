// node test/kaykit-quality-ban.test.mjs — Muse Cape
import { readFileSync, existsSync } from 'node:fs';
import { validateKaykitBan } from '../js/kaykit-quality-ban.js';
const read = (p) => JSON.parse(readFileSync(new URL('../../' + p, import.meta.url), 'utf8'));
const reg = read('game/data/kaykit-quality-ban-20261226.json');
const errors = validateKaykitBan(
  reg,
  read('game/data/downloadable-toolprep-20261226.json'),
  read('game/data/other-games-extract-denominator.json'),
);
for (const p of reg.removed.paths) {
  if (existsSync(new URL('../../' + p, import.meta.url))) errors.push(`banned KayKit file still present: ${p}`);
}
if (errors.length) { console.error('FAIL\n' + errors.join('\n')); process.exit(1); }
console.log(`PASS kaykit=banned-unused removed=${reg.removed.files} exceptions=${reg.exceptionGate.approvedExceptions.length}`);
