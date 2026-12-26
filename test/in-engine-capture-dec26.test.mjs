/* In-engine capture lane Dec 26 2026 — Muse Fringe.
   Regression gates for defects found by actually running the game:
   1. Game._tickHooks was never initialized; ReplayRecorder/training
      attach threw "Cannot read properties of undefined (reading 'push')".
   2. review-stage.html imported vendor/addons/controls/OrbitControls.js
      which did not exist in the repo (404, review stage dead).
   3. Deep customization editors (75 + 50 slots, merged PR #2185) had no
      UI mount; game/deep-customization.html + menu route now mount them. */
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

// 1. Tick hooks initialized + fired + defensive consumers.
const game = read('game/js/game.js');
assert.match(game, /this\._tickHooks = \[\];/, 'Game constructor initializes _tickHooks');
assert.match(game, /for \(const hook of \[\.\.\.this\._tickHooks\]\)/, 'Game._update fires tick hooks');
for (const f of ['game/js/replay.js', 'game/js/training.js']) {
  const src = read(f);
  assert.ok(!/(?<!\?\?= \[\]\)\.)_tickHooks\.push/.test(src.replace(/\(\w+(?:\.game)?\._tickHooks \?\?= \[\]\)\.push/g, '')),
    `${f}: no unguarded _tickHooks.push`);
  assert.match(src, /_tickHooks \?\?= \[\]/, `${f}: defensive tick-hook init`);
}

// 2. OrbitControls vendored at the importmap path review-stage uses.
const orbit = read('game/vendor/addons/controls/OrbitControls.js');
assert.match(orbit, /class OrbitControls/, 'OrbitControls class present');
assert.match(orbit, /from 'three'/, 'OrbitControls imports three (importmap)');
const review = read('game/review-stage.html');
assert.match(review, /three\/addons\/controls\/OrbitControls\.js/, 'review-stage imports OrbitControls via importmap');
assert.match(review, /\"three\/addons\/\": \"\.\/vendor\/addons\/\"/, 'importmap resolves addons to vendored dir');

// 3. Deep customization UI mount: page, menu button, route, ui_sources entry.
const page = read('game/deep-customization.html');
assert.match(page, /CHARACTER_EDITOR/, 'editor page renders Create-A-Fighter');
assert.match(page, /MOVESET_EDITOR/, 'editor page renders Create/Edit Moveset');
assert.match(page, /mountEffectsPicker/, 'editor page mounts hit/aura picker');
assert.match(page, /fightman-shelf-moveset-creator-registry\.json/, 'editor page lists FightMan shelf entries');
assert.match(read('game/js/menus.js'), /mode-deep-custom/, 'menu has DEEP CUSTOMIZATION entry');
assert.match(read('game/js/main.js'), /deep-customization\.html/, 'main routes mode-deep-custom to editor page');
const uiSources = JSON.parse(read('game/ui_sources.json'));
assert.equal(uiSources.screens['screen-deep-customization'].status, 'sourced',
  'ui_sources registers deep customization screen with teardown sources');

console.log('PASS in-engine-capture-dec26: tick hooks, OrbitControls vendored, deep-custom UI mounted');
