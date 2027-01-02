/* Standalone gate for the universal T8 transfer. Run: node test/t8-universal-transfer.test.mjs
   Signed Muse Fringe, Dec 31 2026. */
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { classifyRow, fillFighterRows, reactionClass, receiverPairing, validateTransfer } from '../game/js/t8-universal-transfer.js';

let pass = 0;
const t = (name, fn) => { fn(); pass += 1; console.log('ok -', name); };

t('t8 frame-only ref is broken, never exact', () => {
  assert.equal(classifyRow({ key: '1', anim_ref: 't8:king:1' }).state, 'broken');
});
t('held bank ref is exact; stub fighter is generic', () => {
  assert.equal(classifyRow({ key: '1', anim_ref: 't7:kaz:clip' }).state, 'exact');
  assert.equal(classifyRow({ key: '1', anim_ref: 'ur:ur-char022:ur_m006' }, { stub: true }).state, 'generic');
});
t('missing row borrows same-fighter donor labelled, exact count unmoved', () => {
  const rows = [
    { key: '1', anim_ref: 't3:king:row:110', move_class: 'strike', hit_level: 'h' },
    { key: '2', anim_ref: null, move_class: 'strike', hit_level: 'h' },
  ];
  const filled = fillFighterRows(rows);
  assert.equal(filled[1].after, 'generic');
  assert.equal(filled[1].donor, 't3:king:row:110');
  assert.equal(filled[1].label, 'GENERIC-INTERIM');
  assert.equal(filled.filter((f) => f.after === 'exact').length, 1);
});
t('no donor stays missing with reason', () => {
  const filled = fillFighterRows([{ key: '1', anim_ref: null, move_class: 'strike' }]);
  assert.equal(filled[0].after, 'missing');
  assert.ok(filled[0].reason);
});
t('reaction + receiver: launch/tornado/wall/throw', () => {
  assert.ok(reactionClass({ hit: '+30a', tags: ['trn'] }).includes('tornado'));
  assert.ok(receiverPairing({ hit: '+30a', tags: [] }).slots.includes('air-juggle'));
  assert.equal(receiverPairing({ hitLevel: 't', throw: true, break: '1|2' }).kind, 'throw-pair');
});
t('gate fails unmapped-without-reason and t8-as-exact', () => {
  const bad = [{ id: 'x', base: 'King', rows: [{ key: '1', after: 'missing', reason: null, receiver: {}, reaction: ['standing-hit'] }] }];
  assert.ok(validateTransfer(bad).length >= 1);
  const bad2 = [{ id: 'x', base: 'King', rows: [{ key: '1', after: 'exact', clip: 't8:king:1', receiver: {}, reaction: ['standing-hit'] }] }];
  assert.ok(validateTransfer(bad2).length >= 1);
});
t('transfer data: 84 fighters, every row reasoned/paired, totals add up', () => {
  const doc = JSON.parse(readFileSync(new URL('../game/data/t8-universal-transfer.json', import.meta.url), 'utf8'));
  assert.equal(doc.fighters.length, 84);
  assert.deepEqual(validateTransfer(doc.fighters), []);
  const sum = (sel) => doc.fighters.reduce((a, f) => a + sel(f), 0);
  assert.equal(sum((f) => f.before.total), doc.totals.before.total);
  assert.equal(sum((f) => f.after.exact), doc.totals.after.exact);
  assert.equal(doc.totals.after.exact, doc.totals.before.exact + (doc.legacyExactJoined || 0), 'exact grows only by labelled legacy joins');
  assert.ok(doc.totals.after.missing + doc.totals.after.broken <= doc.totals.before.missing + doc.totals.before.broken);
});
t('frame properties: 43 chars + generic, 6681 moves, miary-zo/roger-jr present', () => {
  const doc = JSON.parse(readFileSync(new URL('../game/data/t8-frame-properties.json', import.meta.url), 'utf8'));
  assert.equal(Object.keys(doc.moves).length, 44);
  assert.equal(doc.totalMovesExclGeneric, 6681);
  assert.ok(doc.moves['miary-zo'] && doc.moves['roger-jr']);
  const king1 = doc.moves.king['1'];
  assert.equal(king1.startup, 10);
});

console.log(`PASS ${pass}/8`);
