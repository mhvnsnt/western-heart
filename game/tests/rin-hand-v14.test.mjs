// Rin hand/finger fix v14 gate — manifest/audit invariants.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
const m = JSON.parse(readFileSync(
  new URL('../../roster/rin/source/rin-hand-fix-manifest.json', import.meta.url), 'utf8'));
assert.equal(m.fighter, 'rin'); assert.equal(m.base, 'Kunimitsu');
assert.equal(m.joints, 73);
assert.equal(m.outsideHandIdentical, true, 'outside-hand weights must stay v13-identical');
for (const f of ['frame0','frame32','frame64','finger_curl_40deg']) {
  const { v13, v14 } = m.audit[f];
  assert.ok(v14.p50 < v13.p50 / 2, `${f} hand p50 strain must drop >2x`);
  assert.ok(v14.edges_gt_50pct < v13.edges_gt_50pct / 2, `${f} bad edges must halve`);
}
for (const [nm, v] of Object.entries(m.massNew)) {
  assert.ok(v > 100, `${nm} must carry real weight (got ${v})`);
}
assert.ok(m.glb.parts >= 1 && m.glb.bytes > 0 && /^[0-9a-f]{64}$/.test(m.glb.sha256));
console.log('rin-hand-v14 gate PASS — Muse Cape');
