// Lane G 2026-12-21: owner-confirmed announcer slots.
// Menu lines the owner says he already recorded must never read as
// not-yet-recorded (never ask him to re-record); wrestling 8 stay
// to-record; no pool may reference a clip that does not exist.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
const m = JSON.parse(readFileSync(new URL('../game/data/voices/announcer.json', import.meta.url)));
const byText = new Map(m.toRecord.map(t => [t.text, t]));
for (const text of ['Choose your soul!', 'Choose your spirit!', 'Versus!', 'Final Round',
  'Champion!', 'Game over', 'Match point!', 'Choose your stage!']) {
  const t = byText.get(text);
  assert(t, `slot missing: ${text}`);
  assert.strictEqual(t.status, 'recorded-owner-confirmed-clip-not-located', text);
}
assert(!byText.has('Select your fighter!'), 'old character-select text must be gone');
assert(![...byText.keys()].some(t => /choose your style/i.test(t)), 'choose-your-style must be gone');
for (const text of ['1... 2... 3!', 'Kick out!', 'Pinfall!', 'Submission!', 'Tap out!',
  'Rope break!', 'Locked up!', 'Count out!']) {
  assert.strictEqual(byText.get(text)?.status, 'not-yet-recorded', text);
}
const ids = new Set(m.clips.map(c => c.id));
for (const [trig, pool] of Object.entries(m.pools))
  for (const id of pool) assert(ids.has(id), `${trig} pool references missing clip ${id}`);
for (const trig of ['spirit-select', 'pin-count', 'kick-out', 'pinfall', 'submission',
  'tap-out', 'rope-break', 'grapple-lock', 'count-out'])
  assert(Array.isArray(m.pools[trig]), `pool missing: ${trig}`);
console.log('announcer-laneG: OK', m.clips.length, 'clips,', Object.keys(m.pools).length, 'pools');
