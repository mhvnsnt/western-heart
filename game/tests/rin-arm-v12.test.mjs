// Rin arm fix v12 gate — manifest/audit invariants (no GLB parse in CI).
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

const m = JSON.parse(readFileSync(
  new URL('../../roster/rin/source/rin-arm-fix-manifest.json', import.meta.url), 'utf8'));

assert.equal(m.fighter, 'rin');
assert.equal(m.base, 'Kunimitsu');
assert.equal(m.joints, 73);
assert.equal(m.outsideArmIdentical, true, 'legs/torso/head weights must stay v11-identical');
assert.ok(m.fingerWeightMass > 0, 'fingers must carry weight');
for (const f of ['frame0', 'frame32', 'frame64']) {
  const { v11, v12 } = m.audit[f];
  assert.ok(v12.p50 < v11.p50 / 4, `${f} arm p50 strain must drop >4x`);
  assert.ok(v12.edges_gt_50pct < v11.edges_gt_50pct / 2, `${f} bad edges must halve`);
}
for (const [helper, r] of Object.entries(m.twistDrive)) {
  assert.ok(r.new_mean_deg < r.old_mean_deg, `${helper} must not double-rotate`);
}
assert.ok(m.glb.parts >= 1 && m.glb.bytes > 0 && /^[0-9a-f]{64}$/.test(m.glb.sha256));
console.log('rin-arm-v12 gate PASS — Muse Cape');
