// Western Heart — jiggle/secondary motion wired everywhere (2026-12-30).
// jiggle.js owns soft tissue (pattern discovery on real authored names,
// squeeze anti-clip), springbones.js owns hair/cloth/tail/accessory and
// excludes jiggle-claimed bones (single-driver), integration.js attaches
// per fighter root after pose. Inventory: 84/84 default models measured.
// Run: node --test test/jiggle-secondary-wire.test.mjs — Muse Fringe
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
await import(join(ROOT, 'tools/anim/node_game_env.mjs'));
const THREE = await import('three');
const JIG = await import(join(ROOT, 'game/js/jiggle.js'));
const SB = await import(join(ROOT, 'game/js/springbones.js'));

function fighter(extra = []) {
  const root = new THREE.Group();
  const mk = (name, parent, x, y, z) => {
    const b = new THREE.Bone(); b.name = name;
    const pw = new THREE.Vector3(); if (parent.isBone) parent.getWorldPosition(pw);
    b.position.set(x - pw.x, y - pw.y, z - pw.z); parent.add(b); b.updateMatrixWorld(true); return b;
  };
  const hips = mk('Hips', root, 0, 1.0, 0), sp = mk('Spine', hips, 0, 1.1, 0);
  const sp1 = mk('Spine1', sp, 0, 1.2, 0), sp2 = mk('Spine2', sp1, 0, 1.32, 0);
  const neck = mk('Neck', sp2, 0, 1.5, 0), head = mk('Head', neck, 0, 1.58, 0.01);
  for (const [s, x] of [['Left', 1], ['Right', -1]]) {
    const sh = mk(s + 'Shoulder', sp2, 0.06 * x, 1.45, 0), arm = mk(s + 'Arm', sh, 0.18 * x, 1.44, 0);
    const fa = mk(s + 'ForeArm', arm, 0.45 * x, 1.44, 0); mk(s + 'Hand', fa, 0.7 * x, 1.44, 0);
    const up = mk(s + 'UpLeg', hips, 0.1 * x, 0.95, 0); mk(s + 'Leg', up, 0.1 * x, 0.52, 0);
  }
  const bones = { hips, sp, sp1, sp2, neck, head };
  for (const [name, parent, x, y, z] of extra) bones[name] = mk(name, bones[parent], x, y, z);
  root.updateMatrixWorld(true);
  return { root, bones };
}

test('soft-tissue classifier matches real authored names, never control bones', () => {
  const cases = {
    LeftBreast: 'breast', 'Breast.L': 'breast', Breast2: 'breast', lBreast: 'breast',
    'DEF-breast.L.001': 'breast', SWG_L_Bust: 'breast', 'Butt.L': 'butt',
    'DEF-butt.Inn.R': 'butt', Belly: 'belly', 'DEF-belly': 'belly',
    ThighFat_L: 'thigh', Pelvic_L: 'pelvic', 'pectoral.L': 'pectoral',
    LeftForeArm: null, 'MCH-breast': null, 'hair01_IK': null,
    'DEF-buttcrack': null, 'Butt_Root.L': null, 'lPectoral(drv)': null, Head: null,
  };
  for (const [name, fam] of Object.entries(cases))
    assert.equal(JIG.classifySoftTissueBone(name), fam, name);
});

test('chain classifier covers tail/ear/scarf/hair variants, no ForeArm false positive', () => {
  const cases = {
    Tail1: 'tail', AC_tail_A: 'tail', 'ear.L': 'accessory', AC_L_ear_A: 'accessory',
    'head earring left': 'accessory', head_earring_left: 'accessory', earL: 'accessory', scarf_left_1: 'cloth', ButtL: 'glutes', Breast2L: 'mammary', 'scarf left 1': 'cloth', 'hair back left 1': 'hair',
    backhair_0: 'hair', sidehair_L: 'hair', 'hair ponytail 1a': 'hair',
    LeftForeArm: null, 'Elbow.L': null, 'MCH-thigh_ik_swing.L': null,
    'hair01_IK': null, detail: null,
  };
  for (const [name, fam] of Object.entries(cases))
    assert.equal(SB.classifyChainBone(name), fam, name);
});

test('jiggle auto-discovers every soft chain on the rig; pectoral satellite not double-driven', () => {
  const { root } = fighter([
    ['LeftBreast', 'sp2', 0.09, 1.36, 0.1], ['RightBreast', 'sp2', -0.09, 1.36, 0.1],
    ['pectoral.L', 'sp2', 0.1, 1.38, 0.08], ['Belly', 'sp1', 0, 1.18, 0.1],
    ['Butt.L', 'hips', 0.09, 0.98, -0.1], ['Butt.R', 'hips', -0.09, 0.98, -0.1],
  ]);
  const rig = JIG.JiggleRig.fromMesh(root, 'auto');
  assert.deepEqual(rig.activeBones.sort(),
    ['Belly', 'Butt.L', 'Butt.R', 'LeftBreast', 'RightBreast']);
  assert.deepEqual(rig.families, { breast: 2, belly: 1, butt: 2 });
  rig.dispose();
  assert.equal(rig.activeBones.length, 0);
});

test('single-driver ownership: springbones excludes jiggle-claimed bones, drives tail/hair/scarf', () => {
  const { root, bones } = fighter([
    ['LeftBreast', 'sp2', 0.09, 1.36, 0.1], ['RightBreast', 'sp2', -0.09, 1.36, 0.1],
    ['Tail1', 'hips', 0, 0.98, -0.15], ['Tail2', 'Tail1', 0, 0.9, -0.3],
    ['Tail3', 'Tail2', 0, 0.82, -0.45],
    ['hair_jiggle_0_0', 'head', 0, 1.68, -0.13], ['hair_jiggle_0_1', 'hair_jiggle_0_0', 0, 1.56, -0.15],
    ['scarf left 1', 'neck', 0.08, 1.48, -0.05], ['scarf left 2', 'scarf left 1', 0.1, 1.36, -0.08],
  ]);
  const rig = JIG.JiggleRig.fromMesh(root, 'auto');
  const sb = new SB.WHSpringBones();
  const n = sb.autoDiscover(root, { exclude: rig.claimedBones });
  assert.equal(n, 3, 'tail + hair + scarf chains');
  const driven = sb.chains.flatMap((c) => c.bones.map((b) => b.name));
  assert.ok(!driven.includes('LeftBreast') && !driven.includes('RightBreast'),
    'soft tissue not double-driven');
  assert.deepEqual(sb.chains.map((c) => c.family).sort(), ['cloth', 'hair', 'tail']);
  assert.equal(sb.removeChainsForRoot(root), 3, 'swap drops chains, no accumulation');
  assert.equal(sb.chains.length, 0);
  void bones;
});

test('soft tissue moves under body motion, stays clamped, settles at rest', () => {
  const { root, bones } = fighter([
    ['LeftBreast', 'sp2', 0.09, 1.36, 0.1], ['RightBreast', 'sp2', -0.09, 1.36, 0.1],
  ]);
  const rig = JIG.JiggleRig.fromMesh(root, 'auto');
  let peak = 0;
  for (let f = 0; f < 120; f++) {
    const t = f / 60;
    bones.hips.position.set(Math.sin(t * 9) * 0.2, 1.0 + Math.abs(Math.sin(t * 5)) * 0.15, 0);
    root.updateMatrixWorld(true);
    rig.update(1 / 60);
    for (const ch of rig.chains) {
      peak = Math.max(peak, ch.offset.length());
      assert.ok(ch.offset.length() <= 0.060001, 'MAX_OFFSET clamp');
    }
  }
  assert.ok(peak > 0.005, `visible travel, peak offset ${peak.toFixed(4)} m`);
  bones.hips.position.set(0, 1.0, 0);
  for (let f = 0; f < 300; f++) { root.updateMatrixWorld(true); rig.update(1 / 60); }
  for (const ch of rig.chains)
    assert.ok(ch.offset.length() < 0.01, `settled, residual ${ch.offset.length().toFixed(4)} m`);
});

test('squeeze anti-clip pulls travel in when a limb capsule penetrates', () => {
  const cap = [{ a: new THREE.Vector3(0, 1, 0), b: new THREE.Vector3(0, 0.5, 0), r: 0.05 }];
  assert.equal(JIG.squeezeFactor(new THREE.Vector3(0.5, 0.75, 0), cap), 1, 'clear limb: full travel');
  const inside = JIG.squeezeFactor(new THREE.Vector3(0.01, 0.75, 0), cap);
  assert.ok(inside < 0.2, `penetrating limb pulls in (${inside.toFixed(2)})`);
  const grazing = JIG.squeezeFactor(new THREE.Vector3(0.06, 0.75, 0), cap);
  assert.ok(grazing > inside && grazing < 1, 'grazing limb partial pull-in');
});

test('integration wires jiggle after pose, before springbones, per fighter root', () => {
  const src = readFileSync(join(ROOT, 'game/js/integration.js'), 'utf8');
  assert.match(src, /tryInit\('jiggle', '\.\/jiggle\.js'/);
  assert.match(src, /JiggleRig\.fromMesh\(root, 'auto'\)/);
  assert.match(src, /autoDiscover\(root, \{ exclude: rig\.claimedBones \}\)/);
  const order = ['S.limbcollision.update', 'S.jiggle.update', 'S.springbones.update']
    .map((k) => src.indexOf(k));
  assert.ok(order[0] < order[1] && order[1] < order[2], 'limb -> jiggle -> springbones');
  assert.match(src, /seenFighters\.get\(key\) !== f\.root/, 'swap re-attaches');
  const jig = readFileSync(join(ROOT, 'game/js/jiggle.js'), 'utf8');
  assert.doesNotMatch(jig, /NOT wired into the game loop yet/, 'GAP-1 closed');
});

test('84-model chain inventory is measured and internally consistent', () => {
  const inv = JSON.parse(readFileSync(
    join(ROOT, 'game/data/jiggle-chain-inventory-20261230.json'), 'utf8'));
  assert.equal(inv.schema, 'wh-jiggle-chain-inventory-v1');
  assert.equal(inv.summary.fighters, 84);
  assert.equal(inv.summary.measured, 84);
  assert.equal(Object.keys(inv.fighters).length, 84);
  assert.equal(inv.summary.withAnySecondary + inv.summary.withNoSecondaryBones, 84);
  assert.ok(inv.summary.withSoftTissue >= 30, 'soft-tissue coverage measured, not assumed');
  // Approved models: no model edits in this lane; Pantera/Okashii have no
  // secondary bones on default rigs, so wiring cannot move them.
  assert.equal(inv.fighters.pantera.drivenSoftBones, 0);
  assert.equal(inv.fighters['okashii-gyoza'].drivenSoftBones, 0);
  assert.ok(inv.fighters.megami.drivenSoftBones >= 2, 'Megami breast bones measured');
  assert.ok(inv.fighters.byou.chains.tail.length >= 4, 'Byou tail chain measured');
});
