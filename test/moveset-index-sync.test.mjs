// game/assets/movesets/index.json is the loader's allow-list: movesets.js _fetchOne() returns null
// for any id not under index.fighters, so a moveset file missing from it is a fighter with no moves.
// 2026-12-14: 26 roster fighters (Bannon and the bf-* Brutal Fist cast) had their entries pasted at
// the TOP level of the index, outside fighters{}, and never loaded a move. Rebuild with
//   python3 tools/moveset-merge/merge_sources.py --index-only
import { readdirSync, readFileSync, statSync } from 'node:fs';
import assert from 'node:assert/strict';
import { FULL_ROSTER } from '../game/js/roster-full.js';

const dir = new URL('../game/assets/movesets/', import.meta.url);
const idx = JSON.parse(readFileSync(new URL('index.json', dir), 'utf8'));
const FIX = 'run: python3 tools/moveset-merge/merge_sources.py --index-only';

assert.deepEqual(Object.keys(idx).sort(), ['fighters', 'format', 'tool'],
  `index.json may only hold format/tool/fighters; stray top-level keys are invisible to the loader (${FIX})`);
assert.equal(idx.format, 'wh-moveset-index/1');

const files = {};
for (const f of readdirSync(dir)) {
  if (!f.endsWith('.json') || f === 'index.json') continue;
  let d; try { d = JSON.parse(readFileSync(new URL(f, dir), 'utf8')); } catch { continue; }
  if (d && typeof d === 'object' && d.moves && typeof d.moves === 'object' && !Array.isArray(d.moves)) files[f.slice(0, -5)] = d;
}
const missing = Object.keys(files).filter(id => !idx.fighters[id]);
const orphans = Object.keys(idx.fighters).filter(id => !files[id]);
assert.deepEqual(missing, [], `moveset files not in index.fighters (their moves never load; ${FIX})`);
assert.deepEqual(orphans, [], `index.fighters entries with no moveset file (fetch 404s; ${FIX})`);
for (const [id, d] of Object.entries(files)) {
  assert.equal(idx.fighters[id].moves, Object.keys(d.moves).length, `${id}: stale move count (${FIX})`);
}

// Every playable fighter that has a moveset file must be loadable.
let roster = 0;
for (const c of FULL_ROSTER) {
  if (!files[c.id]) continue;
  assert.ok(idx.fighters[c.id], `roster fighter ${c.id} has a moveset file but the loader will refuse it`);
  roster++;
}
console.log(`moveset-index-sync: ok (${Object.keys(files).length} files, ${roster} roster fighters loadable)`);
