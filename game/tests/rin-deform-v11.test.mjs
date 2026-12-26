// Rin v11 deform-fix gate: manifest denominators must hold.
// — Muse Cape
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
const m = JSON.parse(readFileSync(new URL('../../roster/rin/source/rin-deform-fix-manifest.json', import.meta.url)));
assert.equal(m.joints, 73);
assert.equal(m.twistJoints.length, 6);
assert.ok(m.audit.after.p95 < m.audit.before.p95 / 3, 'p95 strain must drop >3x');
assert.ok(m.audit.after.edges_gt_50pct < m.audit.before.edges_gt_50pct / 3);
assert.equal(m.glb.parts, 8);
console.log('rin-deform-v11 PASS', m.audit.after);
