/* Rig gate (owner verdict 2026-12-21): proof/match fighter selection
   is rigged+animated only. An UNRIGGED-labelled or pending attire can
   never be selectable or the fight default. Pantera throws = floor. */
globalThis.localStorage = { getItem: () => null, setItem: () => {} };
const { ATTIRE_VARIANTS, isRiggedAttire, selectableAttires, selectedAttireModel } =
  await import('../game/js/attires.js');
const { FULL_ROSTER } = await import('../game/js/roster-full.js');
let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok' : 'FAIL'), m); if (!c) fail++; };

ok(!isRiggedAttire({ label: 'ATTIRE 2 · TRIPO (UNRIGGED)' }), 'unrigged label rejected');
ok(!isRiggedAttire({ label: 'ATTIRE 1', pending: true }), 'pending rejected');
ok(isRiggedAttire({ label: 'ATTIRE 1 · LEO MAN (TRIPO)' }), 'rigged attire accepted');

// No selectable attire anywhere in the roster is unrigged/pending.
let checked = 0, bad = [];
for (const f of FULL_ROSTER) {
  for (const a of selectableAttires(f)) {
    checked++;
    if (/unrigged/i.test(a.label || '') || a.pending) bad.push(`${f.id}:${a.model}`);
  }
  const def = selectedAttireModel(f);
  if (def && /unrigged/i.test(def)) bad.push(`${f.id}:default=${def}`);
}
ok(bad.length === 0, `no unrigged selectable/default (${checked} selectable checked) ${bad.join(',')}`);

// Known unrigged slots are specifically gated out.
for (const model of ['bruno-attire1','skull-tripo','koreshi-attire1','waterfall-attire1','armor-king-attire1','zangief-attire1']) {
  const owner = FULL_ROSTER.find(f => selectableAttires(f).some(a => a.model === model));
  ok(!owner, `${model} not selectable`);
}
// Pantera (quality floor) and Bruno rigged default remain selectable.
const pantera = FULL_ROSTER.find(f => f.id === 'pantera');
ok(pantera && selectableAttires(pantera).length > 0, 'pantera selectable (rigged)');
const bruno = FULL_ROSTER.find(f => f.id === 'bruno');
ok(bruno && selectedAttireModel(bruno) === 'bruno-attire2', 'bruno default is rigged attire2');

console.log(fail ? `${fail} FAIL` : 'all ok');
process.exit(fail ? 1 : 0);
