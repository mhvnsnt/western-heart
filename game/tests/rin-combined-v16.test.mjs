// Rin combined v16 gate — one model: contained cavity + arms/hands/FACS.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
const m = JSON.parse(readFileSync(
  new URL('../../roster/rin/source/rin-combined-v16-manifest.json', import.meta.url), 'utf8'));
assert.equal(m.fighter, 'rin'); assert.equal(m.joints, 73);
for (const c of ['kunimitsu_stance','creepy_smile','finger_curl','facs_creepy_grin'])
  assert.ok(m.anims.includes(c), `missing clip ${c}`);
assert.equal(m.facs_targets.length, 9);
assert.ok(m.bag_bounds_min[0] >= -0.035, 'bag rear must stay inside head shell');
assert.ok(Math.abs(m.bag_bounds_max[2]) <= 0.062, 'bag width contained');
assert.ok(Math.abs(m.sock_bounds_max[2]) <= 0.045, 'sock width contained');
assert.ok(m.exterior_cameras_max_px < 1000, 'no black cavity outside head (back/side)');
assert.ok(m.magenta_cavity_pixels_jaw_peak.front > 10000, 'black cavity visible inside mouth front');
assert.ok(m.arm_audit_v15_frame0.strain_p50 < 0.03, 'v15 arm strain');
assert.ok(m.hand_audit_v14_stance_f0.p50 <= 0.001, 'v14 hand strain');
assert.ok(m.glb.parts >= 1 && /^[0-9a-f]{64}$/.test(m.glb.sha256));
console.log('rin-combined-v16 gate PASS — Muse Cape');
