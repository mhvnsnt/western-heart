/* Ryusan exact T7 throw pairs (2026-12-30) — Muse Fringe.
   Reads the HELD Lucky Chloe (dnc) pair table + clips and Ryusan's moveset from the repo:
   every wired input resolves front/back/left/right to a motion+receiver pair whose clip
   files exist and validate, escapes/damage match the table, the per-fighter caches do not
   collide with Pantera/King clip keys, and the two rows with no held pair stay unwired.
   Run: node game/tests/ryusan-t7-throws.test.mjs */
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  T7_THROW_DIRS, getT7ThrowTable, setT7ThrowTable, resolveT7Throw, t7ThrowBreaks,
  t7ThrowDamageEvents, validateT7ThrowClip, preloadT7Throws, getT7ThrowClipRecord,
  t7ThrowClipPath,
} from '../js/t7-throw-clips.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const readJson = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));
let pass = 0, fail = 0;
const ok = (cond, msg) => { if (cond) pass++; else { fail++; console.log('FAIL', msg); } };

const pairs = readJson('game/assets/anim/t7/dnc/throws/pairs.json');
const ms = readJson('game/assets/movesets/ryusan.json');
ok(pairs.format === 'wh-t7-throw-pairs/1' && pairs.fighter === 't7-dnc', 'dnc pair table identity');
ok(T7_THROW_DIRS.ryusan === 'assets/anim/t7/dnc/throws/', 'ryusan throw dir is dnc');
ok(T7_THROW_DIRS.pantera === 'assets/anim/t7/king/throws/', 'pantera throw dir unchanged (king)');

setT7ThrowTable(pairs, 'ryusan');
const inputs = ['1+3', '2+4', 'f+1+3', 'f+2+4', 'd/f+1+2'];
ok(JSON.stringify(Object.keys(pairs.inputs).sort()) === JSON.stringify([...inputs].sort()),
  'held table inputs are exactly the 5 wired inputs');
let sitCount = 0;
for (const inp of inputs) {
  const key = ms.slots[inp];
  const row = ms.moves[key];
  ok(key === inp + '~t7.throw' && row && row.t7_throw && row.isGrab && row.move_class === 'throw',
    inp + ' slot fires its t7.throw row');
  ok(row && row.t7_throw.table === 'game/assets/anim/t7/dnc/throws/pairs.json',
    inp + ' provenance names the dnc table');
  for (const sit of ['front', 'back', 'left', 'right']) {
    const r = resolveT7Throw(inp, sit, {}, null, 'ryusan');
    ok(!!r && !!r.sit.motion && !!r.sit.receiver, inp + ' ' + sit + ' resolves a pair');
    if (!r) continue;
    sitCount++;
    for (const side of ['motion', 'receiver']) {
      const clip = r.sit[side];
      const path = 'game/assets/anim/t7/dnc/throws/' + clip.key + '.json';
      ok(existsSync(join(root, path)), inp + ' ' + sit + ' ' + side + ' clip held: ' + clip.key);
      const rec = readJson(path);
      const v = validateT7ThrowClip(clip.key, rec, pairs);
      ok(v.ok, inp + ' ' + sit + ' ' + side + ' clip validates (' + v.errors.join('; ') + ')');
      ok(rec.root_t.length === clip.frames, inp + ' ' + sit + ' ' + side + ' frames match table');
    }
  }
  const front = resolveT7Throw(inp, 'front', {}, null, 'ryusan');
  ok(row.damage === front.sit.damage.total, inp + ' row damage = front pair damage ' + front.sit.damage.total);
  const breaks = t7ThrowBreaks(front.sit).map((b) => b.input);
  ok(row.throw_break === ([...new Set(breaks)].join('|') || 'none'), inp + ' break buttons match table');
  const dmg = t7ThrowDamageEvents(front.sit).reduce((a, e) => a + e.amount, 0);
  ok(dmg === front.sit.damage.total, inp + ' damage events sum to pair total');
}
ok(sitCount === 20, '20/20 input x situation pairs resolve (5 inputs x front/back/left/right)');

/* side/back rows are situations of the 1+3 / 2+4 pairs, with the table's own damage */
for (const [sit, dmg] of [['left', 40], ['right', 40], ['back', 50]]) {
  const r = resolveT7Throw('1+3', sit, {}, null, 'ryusan');
  ok(r.sit.damage.total === dmg, '1+3 ' + sit + ' damage ' + dmg);
  ok(r.sit.escapes.length === (sit === 'back' ? 0 : 1), '1+3 ' + sit + ' escape count from table');
}
/* back-turned attempt variant is in the table and selected by requirement */
const bt = resolveT7Throw('1+3', 'front', { selfBackturned: true }, null, 'ryusan');
ok(bt.entry.attempt.name === 'ThrmvBB2_L0', 'BT 1+3 selects ThrmvBB2_L0 attempt');
const plain = resolveT7Throw('1+3', 'front', {}, null, 'ryusan');
ok(plain.entry.attempt.name === 'ThrmvLB2_00', 'plain 1+3 selects ThrmvLB2_00 attempt');

/* every clip the table lists is held on disk (30) */
const clipKeys = Object.keys(pairs.clips);
ok(clipKeys.length === 30, 'table lists 30 clips');
for (const k of clipKeys) {
  const path = 'game/assets/anim/t7/dnc/throws/' + k + '.json';
  ok(existsSync(join(root, path)) && validateT7ThrowClip(k, readJson(path), pairs).ok,
    'held clip validates: ' + k);
}

/* the two throw rows with no held pair stay on their old rows, never invented */
for (const inp of ['WR,f,f,F', 'hcb+1']) {
  ok(ms.slots[inp] === inp && !ms.moves[inp].t7_throw, inp + ' has no t7 pair and stays unwired');
  ok(!resolveT7Throw(inp, 'front', {}, null, 'ryusan'), inp + ' does not resolve in the dnc table');
}

/* per-fighter cache isolation: common_709 exists in both bases with different bytes */
ok(t7ThrowClipPath('common_709', 'ryusan') !== t7ThrowClipPath('common_709', 'pantera'),
  'common_709 paths differ per fighter');
setT7ThrowTable(null, 'ryusan'); setT7ThrowTable(null, 'pantera');
const fakeFetch = async (url) => {
  const p = join(root, 'game', url);
  if (!existsSync(p)) return { ok: false };
  return { ok: true, json: async () => JSON.parse(readFileSync(p, 'utf8')) };
};
const t = await preloadT7Throws('ryusan', fakeFetch);
ok(!!t && getT7ThrowTable('ryusan') === t, 'preload loads the ryusan table');
ok(!!getT7ThrowClipRecord('common_709', 'ryusan'), 'ryusan common_709 record cached under ryusan');
ok(!getT7ThrowClipRecord('common_709', 'pantera'), 'pantera cache untouched by ryusan preload');
ok(!getT7ThrowTable('pantera'), 'pantera table untouched by ryusan preload');

console.log('ryusan-t7-throws: ' + pass + '/' + (pass + fail) + (fail ? ' FAIL' : ' PASS'));
process.exit(fail ? 1 : 0);
