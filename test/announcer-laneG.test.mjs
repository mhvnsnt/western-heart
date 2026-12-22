// Lane G 2026-12-21: owner-confirmed announcer slots.
// Menu lines the owner says he already recorded must never read as
// not-yet-recorded (never ask him to re-record); no pool may
// reference a clip that does not exist.
// Reconciled 2026-12-21 (wrestling completion rebase): the 14:18
// CST batch located match-point (2 takes), stage-select and the
// wrestling 8, so those are asserted as recorded pools, not
// to-record slots. The remaining owner-confirmed menu lines
// (Choose your soul/spirit, Versus, Final Round, Champion,
// Game over) stay recorded-owner-confirmed-clip-not-located:
// their Lane G slots had been clobbered in announcer.json by
// the 14:18 batch merge, which is what broke this test.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
const m = JSON.parse(readFileSync(new URL('../game/data/voices/announcer.json', import.meta.url)));
const byText = new Map(m.toRecord.map(t => [t.text, t]));
for (const text of ['Choose your soul!', 'Choose your spirit!', 'Versus!', 'Final Round',
  'Champion!', 'Game over']) {
  const t = byText.get(text);
  assert(t, `slot missing: ${text}`);
  assert.strictEqual(t.status, 'recorded-owner-confirmed-clip-not-located', text);
}
assert(!byText.has('Select your fighter!'), 'old character-select text must be gone');
assert(![...byText.keys()].some(t => /choose your style/i.test(t)), 'choose-your-style must be gone');
// Located in the owner 14:18 CST batch: recorded clips in pools,
// and no longer carried as to-record / not-yet-recorded.
const clipById = new Map(m.clips.map(c => [c.id, c]));
for (const trig of ['match-point', 'stage-select', 'pin-count', 'kick-out', 'pinfall',
  'submission', 'tap-out', 'rope-break', 'grapple-lock', 'count-out']) {
  assert(Array.isArray(m.pools[trig]) && m.pools[trig].length >= 1, `recorded pool empty: ${trig}`);
  for (const id of m.pools[trig])
    assert.strictEqual(clipById.get(id)?.status, 'recorded', `${trig} clip ${id} recorded`);
}
assert.strictEqual(m.pools['match-point'].length, 2, 'match-point has both owner takes');
for (const text of ['Match point!', '1... 2... 3!', 'Kick out!', 'Pinfall!', 'Submission!',
  'Tap out!', 'Rope break!', 'Locked up!', 'Count out!'])
  assert(byText.get(text)?.status !== 'not-yet-recorded', `${text} recorded, never to-record`);
const ids = new Set(m.clips.map(c => c.id));
for (const [trig, pool] of Object.entries(m.pools))
  for (const id of pool) assert(ids.has(id), `${trig} pool references missing clip ${id}`);
for (const trig of ['spirit-select', 'pin-count', 'kick-out', 'pinfall', 'submission',
  'tap-out', 'rope-break', 'grapple-lock', 'count-out'])
  assert(Array.isArray(m.pools[trig]), `pool missing: ${trig}`);
console.log('announcer-laneG: OK', m.clips.length, 'clips,', Object.keys(m.pools).length, 'pools');
