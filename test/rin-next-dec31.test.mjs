// Rin candidate-22 regression (2026-12-31) — Muse Fringe.
// 1) Served model bundled local-first (bucket has no rin-body-v2 copy:
//    HEAD = 404 verified 2026-12-31; shell fell through to jsDelivr).
// 2) T7 rest pose + move pack name Rin's bound bank (yoshimitsu), not
//    Jin (Demonio sole): the jin entries were inert under the
//    def.bank === bound-bank loader guard and t7MoveClip bank guard.
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { SHELL_BUNDLED_MODELS, resolveAssetCandidates } from '../game/js/asset-config.js';

const RIN = 'game/assets/models/rin-body-v2.glb';
assert.ok(SHELL_BUNDLED_MODELS.includes(RIN), 'rin served model bundled (local-first)');
const cands = resolveAssetCandidates('assets/models/rin-body-v2.glb');
assert.ok(cands[0].endsWith('rin-body-v2.glb') && !cands[0].includes('workers.dev'),
  `repo copy first, got ${cands[0]}`);

const t3 = readFileSync(new URL('../game/js/t3anims.js', import.meta.url), 'utf8');
assert.ok(t3.includes("rin: { bank: 'yoshimitsu', dir: 'assets/anim/t7/yoshimitsu/' }"),
  'rin T7 rest pose + moves on yoshimitsu bank/dir');
assert.equal((t3.match(/rin: \{ bank: 'jin'/g) || []).length, 1, 'exactly one rin jin entry: the live throw-pair bank');
assert.ok(t3.indexOf("rin: { bank: 'jin'") > t3.indexOf('T7_THROW_BASES'), 'rin jin entry is the throw-pair bank, not rest/move');
// Phantom (same Yoshimitsu source) untouched.
assert.ok(t3.includes("phantom: { bank: 'yoshimitsu', dir: 'assets/anim/t7/yoshimitsu/' }"),
  'phantom yoshimitsu wiring untouched');
console.log('rin-next-dec31: PASS');
