// Rin armpit v15 gate — pivot/weight invariants. — Muse Cape
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
const m = JSON.parse(readFileSync(
  new URL('../../roster/rin/source/rin-armpit-v15-manifest.json', import.meta.url), 'utf8'));
assert.equal(m.fighter, 'rin'); assert.equal(m.base, 'Kunimitsu');
assert.equal(m.joints, 73);
assert.ok(m.version.includes('v13 reverted'));
for (const k of ['shoulder','upperArm','upperArmTwist','forearm','forearmTwist'])
  assert.ok(m.pivotX[k] < -0.03 && m.pivotX[k] > -0.07, `${k} pivot on arm centreline`);
for (const f of ['frame0','frame32','frame64'])
  assert.ok(m.audit[f].v15.strain_p50 < 0.04, `${f} strain p50`);
assert.ok(m.glb.parts >= 1 && /^[0-9a-f]{64}$/.test(m.glb.sha256));
console.log('rin-armpit-v15 gate PASS — Muse Cape');
