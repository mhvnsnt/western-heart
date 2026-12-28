import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert';
// Dorowani weights-clean 2026-12-28: exact ship bytes + bleed metrics or FAIL.
const reg = JSON.parse(readFileSync(new URL('../data/dorowani-weights-clean-20261228.json', import.meta.url)));
const glb = readFileSync(new URL('../../' + reg.glb.path, import.meta.url));
assert.equal(glb.length, reg.glb.bytes, 'dorowani GLB byte size changed');
assert.equal(createHash('sha256').update(glb).digest('hex'), reg.glb.sha256, 'dorowani weights-clean GLB hash changed');
assert.equal(reg.base.sha256, '848203a7a7b58c9957a5940c191ce844473732ce3bafada8eef307b188e792cf');
const after = reg.regionMeanWeightsAfter;
assert.equal(after.shell.head, 0); assert.equal(after.shell.armL, 0); assert.equal(after.shell.armR, 0);
assert.ok(after.shell.legL + after.shell.legR < 0.01, 'shell leg bleed must stay removed');
assert.ok(after.tail.legL + after.tail.legR < 0.06, 'tail leg bleed (ground tip only)');
assert.ok(after.crotch.hips > 0.8, 'crotch pelvis-dominant');
assert.ok(after.bottom.spine < 0.05, 'bottom spine drag removed');
for (const p of reg.proof) assert.ok(existsSync(new URL('../../' + p, import.meta.url)), 'missing proof ' + p);
console.log('dorowani-weights-clean PASS glb=' + reg.glb.sha256.slice(0, 12));
