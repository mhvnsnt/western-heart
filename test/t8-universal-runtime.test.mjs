// Universal T8 transfer RUNTIME wiring gate (Dec 31, Muse Fringe).
// The pipeline module alone is not wired: registerMoveset must run it over
// every row of every fighter at load, donor-fill missing/broken anim_refs
// (labelled GENERIC-INTERIM), and expose counts. Run: node test/t8-universal-runtime.test.mjs
import fs from 'node:fs';
import { registerMoveset, applyUniversalTransfer } from '../game/js/movesets.js';

let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok:', m); };

for (const id of ['ryusan', 'rin']) {
  const d = JSON.parse(fs.readFileSync(new URL(`../game/assets/movesets/${id}.json`, import.meta.url), 'utf8'));
  registerMoveset(id, d);
  const e = Object.entries(d.moves);
  ok(d._universal && d._universal.total === e.length, `${id} universal counts cover every row (${JSON.stringify(d._universal)})`);
  ok(e.every(([, v]) => v.universal && v.universal.state), `${id} every row annotated universal state`);
  ok(e.every(([, v]) => v.anim_ref), `${id} every row has a playable anim_ref after donor fill`);
  ok(e.every(([, v]) => v.universal.receiver && v.universal.reaction.length), `${id} every row receiver pairing + reaction class`);
  ok(!e.some(([, v]) => v.universal.state === 'exact' && /^t8:/.test(v.universal.clip || '')), `${id} no t8 frame-only ref counted exact`);
  const gen = e.filter(([, v]) => v.universal.state === 'generic');
  ok(gen.every(([, v]) => v.universal.donorKey && v.universal.label === 'GENERIC-INTERIM'), `${id} generic rows labelled with donor (${gen.length})`);
  ok(globalThis.__WH_UNIVERSAL && globalThis.__WH_UNIVERSAL[id].total === e.length, `${id} counts exposed for proof capture`);
}
console.log(fails ? `${fails} FAIL` : 'ALL PASS');
process.exit(fails ? 1 : 0);
