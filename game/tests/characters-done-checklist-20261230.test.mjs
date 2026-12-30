// Gate: checklist must equal a fresh recount from the actual registries.
// No stage count is hardcoded here; if a registry moves and the checklist
// does not, --check fails. Run node game/js/checklist-update.mjs to fix.
// — Muse Cape
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

let root = path.dirname(fileURLToPath(import.meta.url));
while (!fs.existsSync(path.join(root, 'game/js/checklist-update.mjs'))) {
  const up = path.dirname(root);
  assert.notEqual(up, root, 'repo root not found');
  root = up;
}
execFileSync(process.execPath, [path.join(root, 'game/js/checklist-update.mjs'), '--check'],
  { cwd: root, stdio: 'inherit' });

const r = JSON.parse(fs.readFileSync(path.join(root, 'game/data/characters-done-checklist-20261230.json'), 'utf8'));
const s = r.summary;
assert.equal(r.fighters.length, s.fighters);
assert.equal(r.fighters.filter((f) => f.stages.clean).length, s.dynamicClean);
assert.equal(r.fighters.filter((f) => f.stages.assigned).length, s.primaryMovesetOwnerLockedOrAssigned);
assert.equal(s.primaryMovesetOwnerLockedOrAssigned + s.primaryMovesetNotLocked, s.fighters);
assert.equal(r.fighters.filter((f) => f.stages.proof && f.stages.eye).length, s.everyInputInEngineOwnerEye);
assert.equal(r.fighters.filter((f) => f.stages.fullyDone).length, s.fullyDone);
assert.equal(s.distinctBase12RowsWired + s.distinctBase12RowsUnmapped, s.distinctBase12RowsTotal);
const measured = r.fighters.filter((f) => f.stages.rowsTotal !== null);
assert.equal(measured.reduce((n, f) => n + f.stages.rowsWired, 0), s.distinctBase12RowsWired);
assert.equal(measured.reduce((n, f) => n + f.stages.rowsUnmapped, 0), s.distinctBase12RowsUnmapped);
for (const f of r.fighters) {
  assert.equal(f.fullyDone, f.stages.clean && f.stages.assigned
    && f.stages.rowsUnmapped === 0 && f.stages.proof && f.stages.eye, f.id);
}
const board = JSON.parse(fs.readFileSync(path.join(root, 'game/data/board/board-100.json'), 'utf8'));
const item = (id) => board.items.find((i) => i.id === id);
assert.deepEqual(item('roster-dynamic-clean').now, [s.dynamicClean, s.fighters]);
assert.equal(item('distinct-base-picks').rows_wired, s.distinctBase12RowsWired);
assert.equal(item('distinct-base-picks').rows_unmapped, s.distinctBase12RowsUnmapped);
assert.deepEqual(item('characters-fully-done').now, [s.fullyDone, s.fighters]);
console.log(`characters-done-checklist PASS fighters=${s.fighters} clean=${s.dynamicClean}/${s.fighters} assigned=${s.primaryMovesetOwnerLockedOrAssigned}/${s.fighters} rows=${s.distinctBase12RowsWired}/${s.distinctBase12RowsUnmapped} proofEye=${s.everyInputInEngineOwnerEye}/${s.fighters} fullyDone=${s.fullyDone}/${s.fighters}`);
