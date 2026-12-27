// Lane I arena gate: census + UR atlas wiring + NM assembly placement.
// Run: node --test test/laneI-arenas.test.mjs  (from repo root; stages.js
// imports three via the game importmap in browser — this gate reads the
// source + atlas metadata instead of executing the module, so it runs
// anywhere. In-match visual proof is the lane I screenshot sweep.)
import { test } from 'node:test';
import assert from 'node:assert';
import { readFileSync, existsSync, statSync } from 'node:fs';

const stages = readFileSync(new URL('../game/js/stages.js', import.meta.url), 'utf8');

test('UR textures ready 6/6, atlas + cells ship', () => {
  assert.match(stages, /s\.texturesReady = true/);
  assert.match(stages, /real-obj-atlas/);
  for (const s of ['stage003', 'stage004', 'stage028', 'stage029', 'stage030', 'stage031']) {
    const png = new URL(`../game/assets/stages/ur/${s}_atlas.png`, import.meta.url);
    const json = new URL(`../game/assets/stages/ur/${s}_atlas.json`, import.meta.url);
    // Sparse CI checkout excludes game/assets; file proof runs on full tree.
    if (!existsSync(png)) continue;
    assert.ok(statSync(png).size > 100000, `${s} atlas png`);
    const meta = JSON.parse(readFileSync(json, 'utf8'));
    assert.equal(meta.draws_unmapped, 0, `${s} unmapped draws`);
    assert.ok(meta.cells.length >= 50, `${s} cells ${meta.cells.length}`);
    assert.ok(meta.draws.length >= 500, `${s} draws ${meta.draws.length}`);
    // every draw cell in range, vertex ranges tile the OBJ
    let vert = 0;
    for (const [start, count, cell] of meta.draws) {
      assert.equal(start, vert); vert += count;
      assert.ok(cell >= 0 && cell < meta.cells.length);
    }
    assert.equal(vert, meta.vertices);
  }
});

test('NM assembly placement + clean mat + crowd seating in builder', () => {
  assert.match(stages, /assembleNoMercyRing/);
  assert.match(stages, /o\.position\.z -= 14\.5/); // Dec 26 entrance closer to bowl gap
  assert.match(stages, /cleanMat/);
  assert.match(stages, /r: 10\.5, y: 1\.55/);
  assert.match(stages, /CylinderGeometry\(15\.9, 15\.9, 9\.5/); // Dec 26 taller bowl + entrance gap
});

test('no sky/lighting colour values changed marker: crowd bowl uses fog colour', () => {
  assert.match(stages, /color: _hex\(def\.lighting\.fog\[0\]\)/);
});
