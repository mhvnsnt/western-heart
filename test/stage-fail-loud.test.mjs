/* stage-fail-loud.test.mjs — lane 2 (2026-12-21): arena fail-loud + dedupe.
 * Owner law: a missing stage asset is a LOUD error, never a silent
 * procedural substitute. Guards, text-level like ur-stages.test.mjs
 * (stages.js needs the browser three build):
 *  - zero console.warn in stages.js; every asset catch routes to
 *    stageAssetError (console.error + on-screen banner + record);
 *  - no procedural blockout fallback for the Helix GLB;
 *  - No Mercy arenas registered once (GLB tier only, no OBJ tier,
 *    no 'WRESTLING' tier in STAGE_TIERS);
 *  - crowd sprites held in-repo and wired for ring arenas;
 *  - over-CF-cap bundled models remote-first on the full-site host.
 * Run: node --test test/stage-fail-loud.test.mjs (from repo root)
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const stages = readFileSync(join(ROOT, 'game', 'js', 'stages.js'), 'utf8');
const assetCfg = readFileSync(join(ROOT, 'game', 'js', 'asset-config.js'), 'utf8');
const select = readFileSync(join(ROOT, 'game', 'js', 'select-screen.js'), 'utf8');

test('fail-loud: no silent warn fallbacks in stages.js', () => {
  assert.equal((stages.match(/console\.warn/g) || []).length, 0);
  assert.match(stages, /export function stageAssetError/);
  assert.match(stages, /console\.error\(`\[WH\]\[STAGE-ASSET-ERROR\]/);
  assert.match(stages, /wh-stage-asset-error/);
  assert.ok((stages.match(/stageAssetError\(def,/g) || []).length >= 10,
    'every builder asset catch routes to stageAssetError');
  assert.doesNotMatch(stages, /blockout fallback/);
  assert.doesNotMatch(stages, /palette backdrop only/);
  assert.doesNotMatch(stages, /BUILDERS\[def\.builder\] \|\| buildShrine/);
});

test('No Mercy dedupe: one registration per arena', () => {
  assert.doesNotMatch(stages, /tier: 'WRESTLING'/);
  assert.doesNotMatch(stages, /'WWF NO MERCY', 'WRESTLING'/);
  const nmIds = [...stages.matchAll(/'(nm-[a-z-]+)', '[A-Z]/g)].map(m => m[1]);
  assert.equal(new Set(nmIds).size, nmIds.length, 'duplicate nm- ids: ' + nmIds);
  assert.equal(nmIds.length, 17);
});

test('crowd: held ROM sprites wired for ring arenas', () => {
  assert.match(stages, /function buildCrowd/);
  assert.match(stages, /if \(def\.ropes\) buildCrowd/);
  for (const f of ['crowd-front-1-frame-1.png', 'crowd-front-1-frame-2.png',
    'crowd-middle-1-left-frame-1.png', 'crowd-back-row-3-frame-2.png']) {
    // Sparse CI checkout may not materialise game/assets: fall back to
    // git's object store (the commit under test), like cf-pages test.
    const rel = join('game', 'assets', 'stages', 'nomercy', 'crowd', f);
    let ok = existsSync(join(ROOT, rel));
    if (!ok) { try { execFileSync('git', ['cat-file', '-e', `HEAD:${rel}`], { cwd: ROOT }); ok = true; } catch {} }
    assert.ok(ok, f);
  }
});

test('demonio attire1: over-cap bundled models remote-first on full site', () => {
  assert.match(assetCfg, /OVER_CAP_REMOTE_FIRST/);
  assert.match(assetCfg, /roster\/demonio\/attires\/attire1\/model\.glb/);
  assert.match(assetCfg, /isFullSiteHost\(\) && isRemoteReady\(\) && OVER_CAP_REMOTE_FIRST\.has/);
});

test('roster: byou and zen selectable (not hidden)', () => {
  const hidden = select.match(/SELECT_HIDDEN = new Set\(\[([^\]]*)\]/)[1];
  assert.doesNotMatch(hidden, /'byou'/);
  assert.doesNotMatch(hidden, /'zen'/);
});
