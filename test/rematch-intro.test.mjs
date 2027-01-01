// Lane 1 (2026-12-21): rematch intro — the 9th playable-match stage.
// Bug: versus REMATCH called _beginVersus(p1, p2) with no stage, so
// startFightViaStage (mode 'versus', no skipStage) parked the player on
// the arena-select screen and the rematch intro never played on its own
// (the 2026-12-21 playable-match capture ended on that screen).
// Fix: rematch carries the arena just played (game._stageId) through the
// existing resume path (stage + skipStage), Tekken rematch rule: same
// fighters, same arena, straight to ROUND 1. Team-battle rematch and the
// elimination next-fighter step-in carry the same arena the same way.
// Run: node test/rematch-intro.test.mjs (repo root)
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];
const ok = (c, m) => { if (!c) failures.push(m); else console.log('  ok: ' + m); };
const modes = readFileSync(join(root, 'game/js/modes.js'), 'utf8');
const main = readFileSync(join(root, 'game/js/main.js'), 'utf8');

// The routing rule that caused the bug stays explicit in main.js.
ok(main.includes("if ((opts.mode !== 'versus' && opts.mode !== 'wrestling') || opts.skipStage)"),
  'startFightViaStage: versus without skipStage goes to arena select');
// Resume path turns a carried stage into skipStage.
ok(modes.includes('opts.stage = resume.stage; opts.skipStage = true;'),
  '_beginVersus resume stage sets skipStage');
// Versus rematch carries the arena just played.
ok(modes.includes('const stage = this.game._stageId || null;'),
  'rematch reads the arena just played');
ok(modes.includes('this._beginVersus(this._lastVersus[0], this._lastVersus[1], stage ? { stage } : null);'),
  'versus rematch passes stage through resume path');
ok(!modes.includes('this._beginVersus(this._lastVersus[0], this._lastVersus[1]);'),
  'no stage-less versus rematch call remains');
// Team rematch + elimination step-in carry the same arena.
ok(modes.includes('this._beginTeamVersus(this._lastTeamDraft, this.game._stageId || null);'),
  'team rematch carries arena');
ok(modes.includes('const stageOpts = rematchStage ? { stage: rematchStage, skipStage: true } : {};'),
  'team versus applies stageOpts only on rematch');
ok(modes.includes("stage: this.game._stageId, skipStage: true"),
  'elimination next fighter steps in at same arena');
// First-time versus still picks an arena (no behavior change there).
ok(modes.includes("if (r.stageMode === 'random')"),
  'versus setup stage mode untouched');

if (failures.length) { console.error('FAIL:\n' + failures.join('\n')); process.exit(1); }
console.log('rematch-intro: all ok');
