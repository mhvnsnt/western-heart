// Owner 2026-12-23: collision/self-collision everything — hair/cloth chains
// discovered by plain names (not only *_jiggle) and colliding against a
// full-body capsule set (head/neck/chest/abdomen/pelvis/arms/forearms/
// thighs/shins), with measured penetration after solve.
// Run: node --test test/self-collision-capsules.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
await import(join(ROOT, 'tools/anim/node_game_env.mjs'));
const THREE = await import('three');
const SB = await import(join(ROOT, 'game/js/springbones.js'));

function fighter() {
  const root = new THREE.Group();
  const mk = (name, parent, x, y, z) => {
    const b = new THREE.Bone(); b.name = name;
    const pw = new THREE.Vector3(); if (parent.isBone) parent.getWorldPosition(pw);
    b.position.set(x - pw.x, y - pw.y, z - pw.z); parent.add(b); b.updateMatrixWorld(true); return b;
  };
  const hips = mk('Hips', root, 0, 1.0, 0), sp = mk('Spine', hips, 0, 1.1, 0), sp1 = mk('Spine1', sp, 0, 1.2, 0);
  const sp2 = mk('Spine2', sp1, 0, 1.32, 0), neck = mk('Neck', sp2, 0, 1.5, 0), head = mk('Head', neck, 0, 1.58, 0.01);
  for (const [s, x] of [['Left', 1], ['Right', -1]]) {
    const sh = mk(s + 'Shoulder', sp2, 0.06 * x, 1.45, 0), arm = mk(s + 'Arm', sh, 0.18 * x, 1.44, 0);
    const fa = mk(s + 'ForeArm', arm, 0.45 * x, 1.44, 0); mk(s + 'Hand', fa, 0.7 * x, 1.44, 0);
    const up = mk(s + 'UpLeg', hips, 0.1 * x, 0.95, 0); const leg = mk(s + 'Leg', up, 0.1 * x, 0.52, 0);
    mk(s + 'Foot', leg, 0.1 * x, 0.08, 0.05);
  }
  // plain-named hair + cape chains (the previously undiscovered families)
  const h0 = mk('hair_01', head, 0, 1.68, -0.13), h1 = mk('hair_02', h0, 0, 1.5, -0.15);
  mk('hair_03', h1, 0, 1.32, -0.16);
  const c0 = mk('cape_01', neck, 0, 1.48, -0.16), c1 = mk('cape_02', c0, 0, 1.25, -0.2);
  mk('cape_03', c1, 0, 1.0, -0.22);
  root.updateMatrixWorld(true);
  return root;
}

test('full-body capsule set builds (15 capsules, all parts)', () => {
  const cols = SB.bodyColliders(fighter());
  const parts = cols.map(c => c.part).sort();
  assert.equal(cols.length, 15, parts.join(','));
  for (const p of ['head','neck','chest','abdomen','pelvis','shoulder','upperArm','forearm','thigh','shin'])
    assert.ok(parts.includes(p), p);
});

test('plain hair_* and cape_* chains discovered with colliders', () => {
  const springs = new SB.WHSpringBones();
  const n = springs.autoDiscover(fighter());
  assert.ok(n >= 2, `chains=${n}`);
  for (const c of springs.chains) assert.ok(c.colliders.length >= 10, `colliders=${c.colliders.length}`);
});

test('hair/cape tails end outside body capsules after solve (penetration gate)', () => {
  const root = fighter();
  const springs = new SB.WHSpringBones();
  springs.autoDiscover(root);
  for (let i = 0; i < 120; i++) springs.update(1 / 60, i / 60);
  for (const c of springs.chains) {
    const shapes = c._colliderShapes();
    const pts = c._tails.map(t => t.cur);
    const { worst } = SB.capsulePenetration(pts, shapes);
    // length-keep ends the iteration; residual must stay millimetric
    assert.ok(worst < 0.02, `worst penetration ${worst.toFixed(4)}m`);
  }
});
