/* Arena eye/upgrades Dec 27, 2026 — Muse Fringe.
   Rest-19 (PR #2218) 3-way merged onto main after wrestling-18
   (#2219), T3 exporter fix (#2217), cage camera (#2221) and Tekken
   presentation (#2222): this gate proves neither side regressed.
   Run: node --test test/arena-eye-dec27.test.mjs */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('..', import.meta.url);
const stages = readFileSync(fileURLToPath(new URL('game/js/stages.js', root)), 'utf8');

test('sunra: regenerated stg_n atlas sampled again (T3 fix merged)', () => {
  assert.match(stages, /loadAsync\('assets\/stages\/t3\/stg_n_atlas\.png'\)/);
  assert.ok(!stages.includes('Atlas map intentionally not sampled'),
    'broken-exporter hold is over; atlas restore must stay wired');
  assert.match(stages, /stageAssetError\(def, 'atlas', 'assets\/stages\/t3\/stg_n_atlas\.png'/,
    'missing atlas is fail-loud, never a silent silhouette');
});

test('t3 floors: per-stage kind + tint grading, no flat neutral plane', () => {
  assert.match(stages, /floor: \{ kind: floorKind, tint: floorTint, repeat: 14/);
  assert.ok(!stages.includes("tint: '#8a8a8a', repeat: 26"),
    'neutral flat T3 floor must not return');
});

test('wrestling/cage main work preserved through rest-19 merge', () => {
  assert.match(stages, /const NM_EXPOSURE = \{/);
  assert.match(stages, /steel-cage-wall-/);
  assert.match(stages, /ALL FOUR walls stay visible/);
  assert.match(stages, /nmSurfaceClass/);
  assert.match(stages, /buildCrowd/);
});

test('rest-19 work preserved through merge onto newer main', () => {
  assert.match(stages, /urView/);
  assert.match(stages, /CylinderGeometry\(19, 19, 13, 48, 1, true\)/);
  assert.match(stages, /glb: 'assets\/stages\/cape-house\/living-room\.glb'/);
  assert.ok(!stages.includes('<<<<<<<'), 'no conflict markers ship');
});
