// Rin armpit fix v13 gate — manifest/audit invariants.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
const m = JSON.parse(readFileSync(
  new URL('../../roster/rin/source/rin-armpit-fix-manifest.json', import.meta.url), 'utf8'));
assert.equal(m.fighter, 'rin'); assert.equal(m.base, 'Kunimitsu');
assert.equal(m.joints, 73);
assert.equal(m.outsideShoulderIdentical, true);
for (const s of ['L', 'R'])
  assert.ok(m.stats[s].axilla_upperArm_mass_v13 < m.stats[s].axilla_upperArm_mass_v12 / 10,
    `${s} axilla must not ride upperArm`);
for (const f of ['frame0', 'frame32', 'frame64']) {
  const { v12, v13 } = m.audit[f];
  assert.ok(v13.p50 < v12.p50 / 2, `${f} shoulder p50 strain must halve`);
  assert.ok(v13.edges_gt_50pct < v12.edges_gt_50pct * 0.6, `${f} bad edges must drop`);
}
assert.ok(m.glb.parts >= 1 && /^[0-9a-f]{64}$/.test(m.glb.sha256));
console.log('rin-armpit-v13 gate PASS — Muse Cape');
