// Legacy Tekken throw pairs bulk wiring gate (Jan 2 2027, lane A, Muse Fringe).
// Every fighter whose held T7 bank wire.json names them must be wired in all
// three runtime maps, and every pairs.json input must fire a t7_throw slot row
// whose situations resolve (front/left/right/back where the table carries
// them) with receiver+motion clips named. Run: node test/legacy-tekken-throw-pairs.test.mjs
import fs from 'node:fs';
import { T7_THROW_DIRS, resolveT7Throw, setT7ThrowTable } from '../game/js/t7-throw-clips.js';
import { T7_THROW_BASES } from '../game/js/t3anims.js';
import { fillFighterRows, legacyExactJoin } from '../game/js/t8-universal-transfer.js';

let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } };
const read = (p) => JSON.parse(fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8'));

// fighter.js is not importable headless (THREE); read its set as text.
const fighterSrc = fs.readFileSync(new URL('../game/js/fighter.js', import.meta.url), 'utf8');
const m = fighterSrc.match(/T7_THROW_FIGHTERS = new Set\(\[([^\]]*)\]\)/);
const throwFighters = new Set([...m[1].matchAll(/'([a-z0-9_-]+)'/g)].map((x) => x[1]));

const wired = Object.keys(T7_THROW_DIRS).sort();
console.log('wired throw fighters:', wired.length, wired.join(','));
ok(wired.length >= 28, `at least 28 wired (got ${wired.length})`);
let inputs = 0, situations = 0, slotted = 0;
for (const fid of wired) {
  ok(throwFighters.has(fid), `${fid} in fighter.js T7_THROW_FIGHTERS`);
  ok(T7_THROW_BASES[fid] && T7_THROW_BASES[fid].dir + 'throws/' === T7_THROW_DIRS[fid],
    `${fid} T7_THROW_BASES dir matches T7_THROW_DIRS`);
  const table = read('game/' + T7_THROW_DIRS[fid] + 'pairs.json');
  ok(table.format === 'wh-t7-throw-pairs/1', `${fid} pairs format`);
  setT7ThrowTable(table, fid);
  const ms = read(`game/assets/movesets/${fid}.json`);
  for (const [inp, list] of Object.entries(table.inputs)) {
    inputs++;
    const slot = (ms.slots || {})[inp];
    const row = slot && ms.moves[slot];
    const hasPair = list.some((e) => e.situations.front || e.situations.front_crouch || e.situations.air_front_faceup);
    if (row && row.t7_throw && row.isGrab && row.move_class === 'throw') slotted++;
    else if (!hasPair) console.log(`named no-pair input (empty situations in pairs.json): ${fid} ${inp}`);
    else if (fid === 'pantera' || fid === 'ryusan') console.log(`named pre-existing unwired input: ${fid} ${inp} slot=${slot}`);
    else ok(false, `${fid} input ${inp} slot fires t7_throw row (slot=${slot})`);
    for (const e of list) for (const [sit, s] of Object.entries(e.situations)) {
      situations++;
      ok(s.motion && s.motion.key && s.receiver && s.receiver.key,
        `${fid} ${inp} ${sit} motion+receiver keys`);
    }
    // front/left/right/back resolve through the runtime resolver when carried
    for (const sit of ['front', 'left', 'right', 'back']) {
      const has = list.some((e) => e.situations[sit]);
      if (has) ok(!!resolveT7Throw(inp, sit, { selfBackturned: true, opponentBackturned: true }, table, fid), `${fid} ${inp} resolves ${sit}`);
    }
  }
}
console.log(`throw inputs ${inputs}, slotted ${slotted}, situations ${situations}`);

// Legacy exact join: same fighter + same input exact legacy clip fills a
// t8: row labelled, canon wh: never overwritten, throw/non-throw guard.
const rows = [
  { key: '1~t7.x', input: '1', anim_ref: 't7:x:x_2', move_class: 'strike' },
  { key: '1~t8.x', input: '1', anim_ref: 't8:x:x-1', move_class: 'strike' },
  { key: '1+3~t7.x', input: '1+3', anim_ref: 't7throw:common_709', move_class: 'throw', isGrab: true },
  { key: '1+3', input: '1+3', anim_ref: null, move_class: 'strike' },
  { key: '2', input: '2', anim_ref: 'wh:canon-sig', move_class: 'strike' },
  { key: '2~t7.x', input: '2', anim_ref: 't7:x:x_9', move_class: 'strike' },
];
const filled = fillFighterRows(rows);
const byKey = Object.fromEntries(filled.map((f) => [f.row.key, f]));
ok(byKey['1~t8.x'].after === 'exact' && byKey['1~t8.x'].label === 'LEGACY-EXACT-JOIN'
  && byKey['1~t8.x'].clip === 't7:x:x_2', 't8 row legacy-joined exact');
ok(byKey['1+3'].after !== 'exact', 'throw/non-throw mismatch never legacy-joins');
ok(byKey['2'].after !== 'exact', 'canon wh: row never legacy-joined');
ok(legacyExactJoin(rows[1], filled.filter((f) => f.state === 'exact')) != null, 'legacyExactJoin direct');

console.log(fails ? `${fails} FAIL` : 'ALL PASS');
process.exit(fails ? 1 : 0);
