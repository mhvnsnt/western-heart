/* Tekken 8 everything checklist gate (lane C, Dec 30 2026).
   Signed: Muse Fringe. A T8 system cannot silently drop from
   the registry, lose its denominator, or claim bytes/proof it
   does not have. Run: node test/t8-systems-checklist.test.mjs */
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import {
  REQUIRED_SYSTEM_IDS, T8_CHECKLIST_SUMMARY, WIRED_HELD_MODULES,
  validateChecklist,
} from '../game/js/t8-systems-checklist.js';

const reg = JSON.parse(readFileSync(
  new URL('../game/data/t8-systems-checklist.json', import.meta.url), 'utf8'));

assert.equal(REQUIRED_SYSTEM_IDS.length, 30, '30 required systems');
assert.equal(reg.systems.length, 30, 'registry carries 30/30 systems');
assert.deepEqual(validateChecklist(reg), [], 'checklist gate green');
assert.equal(T8_CHECKLIST_SUMMARY.systems, 30);
assert.match(T8_CHECKLIST_SUMMARY.contentBytes, /^0\/7/);
assert.match(T8_CHECKLIST_SUMMARY.frame, /^43\/43/);

/* Held-but-unwired modules are reachable through the checklist
   module game.js imports — functions, not just names. */
assert.equal(typeof WIRED_HELD_MODULES.t8ReferenceCore.tornado, 'function');
assert.equal(typeof WIRED_HELD_MODULES.t8ReferenceCore.blockedChip, 'function');
assert.equal(typeof WIRED_HELD_MODULES.limbCollision.solveLimbCollision, 'function');
assert.equal(typeof WIRED_HELD_MODULES.characterSystems.coverage, 'function');
assert.equal(WIRED_HELD_MODULES.t8ReferenceCore.T8.heatGaugeFrames, 900);

/* Regression traps: dropping a row or inflating bytes fails. */
const dropped = structuredClone(reg);
dropped.systems = dropped.systems.filter((s) => s.id !== 'joint-limits');
assert.ok(validateChecklist(dropped).some((e) => e.includes('joint-limits')));
const inflated = structuredClone(reg);
inflated.headline_denominators.t8_content_bytes_classes.held = 7;
assert.ok(validateChecklist(inflated).length > 0, 'bytes cannot inflate without proof');
const unlabelled = structuredClone(reg);
unlabelled.systems.find((s) => s.id === 'joint-limits').wh_held = 'T8 values';
assert.ok(validateChecklist(unlabelled).length > 0, 'WH defaults cannot pass as T8');

console.log('t8-systems-checklist: 30/30 systems, bytes 0/7, frame 43/43 — PASS');
