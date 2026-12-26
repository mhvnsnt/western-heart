// Roster rig fixes (owner 2026-12-22, lane 1). Node, no browser.
// Run: node --test test/roster-rig-fixes.test.mjs
//
// Owner direction (verbatim substance, AGENT_COMMS 2026-12-22):
// Pantera rig/skeleton/mesh/topology/skin weights = standard for all
// characters; fix ankle/knee/crush/handcuff/facing families
// generically source-exact; 60 Hz frame audit, eye-checked frames;
// Madelyn is a test rig for morphs/bones/joints/keys, not a roster
// fighter; decoded Tekken 7 + Tekken 8 top-level routes, no
// shortcuts/hand-tooling.
//
// Pins: (1) Madelyn test-rig reclassification + denominators,
// (2) own-bank bind for burger/purplerain/negativo (their own T7
// generic bank, never a proxy), zen still unmapped, (3) leg_gate
// facing from toe direction axis-snapped (the foot-weighted
// centroid flipped on bf-* template rigs and reported correct
// knees as bending backward), toe-off feet not judged toes-back.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
await import(join(ROOT, 'tools/anim/node_game_env.mjs'));
const THREE = await import('three');
const { FULL_ROSTER } = await import(join(ROOT, 'game/js/roster-full.js'));
const F = await import(join(ROOT, 'game/js/fighter.js'));
const T = await import(join(ROOT, 'game/js/t3anims.js'));
// Sparse CI checkout (game-checks.yml) omits tools/anim/leg_gate.mjs and
// its chain (clay_render/tex_decode/vendor) plus roster_dynamic_gate.mjs,
// so those imports crash the whole file in CI. Verify on a full tree; in
// sparse CI skip only the leg_gate subtests, loudly. Removing the skip =
// add the leg_gate chain to the workflow sparse-checkout (needs
// workflow-scope/browser upload).
const LG_PATH = join(ROOT, 'tools/anim/leg_gate.mjs');
const LG = existsSync(LG_PATH) ? await import(LG_PATH) : null;
const SPARSE_SKIP = LG ? false : 'sparse CI checkout without tools/anim/leg_gate.mjs — verified on full tree';

test('madelyn is the test rig, excluded from fighter denominators, material kept', () => {
  const fighters = FULL_ROSTER.filter((f) => !f.testRig);
  assert.equal(FULL_ROSTER.length, 85); // +Okashii Gyoza selectable, lane1 Dec 26
  assert.equal(fighters.length, 84);
  const madelyn = FULL_ROSTER.find((f) => f.id === 'madelyn');
  assert.equal(madelyn.testRig, true);
  assert.equal(madelyn.model, 'madelyn', 'test-rig model material kept, not deleted');
  assert.ok(fighters.every((f) => f.moveset), 'every fighter has a moveset 84/84');
  const select = readFileSync(join(ROOT, 'game/js/select-screen.js'), 'utf8');
  const hidden = select.match(/SELECT_HIDDEN = new Set\(\[([\s\S]*?)\]\)/)[1];
  assert.ok(!hidden.includes("'madelyn'"), 'selectable 85/85: madelyn not hidden from select');
  const gatePath = join(ROOT, 'tools/anim/roster_dynamic_gate.mjs');
  if (existsSync(gatePath)) {
    const gate = readFileSync(gatePath, 'utf8');
    assert.match(gate, /filter\(\(r\) => !r\.testRig\)/, 'dynamic gate --all excludes test rigs');
    assert.match(gate, /fps = 60/, 'dynamic gate defaults to 60 Hz frame audit');
  } else {
    console.log('ok: sparse CI checkout without roster_dynamic_gate.mjs — gate text check skipped here, verified on full tree');
  }
});

test('own-bank bind: burger/purplerain/negativo bind their own T7 bank, zen unmapped', async () => {
  // Same load order as the game/clay path: moveset index first, so
  // bankIdFor sees each fighter's own base source (bob/lee/negan).
  const M = await import(join(ROOT, 'game/js/movesets.js'));
  await M.loadFighterMovesets();
  await M.ensureMovesets(['burger', 'purplerain', 'negativo', 'zen', 'pantera']);
  assert.equal(F.bankIdFor('burger', 'burger'), 't7_bob');
  assert.equal(F.bankIdFor('purplerain', 'purplerain'), 't7_lee');
  assert.equal(F.bankIdFor('negativo', 'negativo'), 't7_negan');
  assert.equal(F.bankIdFor('zen', 'zen'), null, 'zen stays unmapped (no proxy substitution)');
  assert.equal(F.bankIdFor('pantera', 'pantera'), 'king', 'pantera bank unchanged');
  assert.equal(T.T7_STANCES.burger.bank, 't7_bob');
  assert.equal(T.T7_STANCES.purplerain.bank, 't7_lee');
  assert.equal(T.T7_STANCES.negativo.bank, 't7_negan');
  assert.equal(T.T7_MOVES.burger.bank, 't7_bob');
  assert.equal(T.T7_MOVES.purplerain.bank, 't7_lee');
  assert.equal(T.T7_MOVES.negativo.bank, 't7_negan');
});

// Synthetic bf-template-shaped rig: named Left bones on the mesh's
// anatomical right, toe bones pointing +Z, foot-weighted vertices
// centroid behind the ankle. The old centroid facing flipped left
// and reported the correct knee bend as knee-back.
function buildTemplateRig() {
  const B = (name, parent, x, y, z) => {
    const b = new THREE.Bone(); b.name = name; b.position.set(x, y, z);
    if (parent) parent.add(b); return b;
  };
  const model = new THREE.Group(); model.name = 'template-instance';
  const hips = B('Hips', model, 0, 1.0, 0);
  const legs = {};
  for (const s of ['Left', 'Right']) {
    const d = s === 'Left' ? -1 : 1; // named Left on anatomical right
    const up = B(s + 'UpLeg', hips, d * 0.10, -0.05, 0);
    const leg = B(s + 'Leg', up, d * 0.05, -0.45, 0.02);
    const foot = B(s + 'Foot', leg, d * 0.05, -0.45, -0.02);
    const toe = B(s + 'ToeBase', foot, d * 0.03, -0.05, 0.13);
    legs[s] = { up, leg, foot, toe };
  }
  // Skinned mesh: foot-weighted vertices behind the ankle (calf/shoe
  // weights), the centroid trap.
  const verts = [], skinIndex = [], skinWeight = [];
  const bones = [hips, legs.Left.up, legs.Left.leg, legs.Left.foot, legs.Left.toe,
    legs.Right.up, legs.Right.leg, legs.Right.foot, legs.Right.toe];
  for (const s of ['Left', 'Right']) {
    const fi = bones.indexOf(legs[s].foot);
    for (let i = 0; i < 40; i++) {
      verts.push((s === 'Left' ? -0.2 : 0.2), 0.05 + (i % 5) * 0.01, -0.25);
      skinIndex.push(fi, 0, 0, 0); skinWeight.push(1, 0, 0, 0);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndex, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeight, 4));
  const mesh = new THREE.SkinnedMesh(geo, new THREE.MeshBasicMaterial());
  model.add(mesh);
  mesh.bind(new THREE.Skeleton(bones));
  model.updateMatrixWorld(true);
  return { model, legs, hips };
}

test('leg_gate facing: toe direction wins over foot centroid, knee bend is not knee-back', { skip: SPARSE_SKIP }, () => {
  const { model, legs } = buildTemplateRig();
  const L = LG.findLegs(model);
  const ref = LG.captureBind(model, L.legs);
  const bind = LG.measure(model, L.legs, ref);
  assert.ok(bind.L.toes > 0.9 && bind.R.toes > 0.9, `bind toes forward ${JSON.stringify(bind)}`);
  // Bend both knees forward (shin swings back about the lateral axis,
  // the anatomical knee direction for a +Z-facing mesh).
  for (const s of ['Left', 'Right']) legs[s].leg.rotation.x = 0.9;
  model.updateMatrixWorld(true);
  const m = LG.measure(model, L.legs, ref);
  assert.equal(m.L.kneeBack, 0, `L kneeBack ${m.L.kneeBack}`);
  assert.equal(m.R.kneeBack, 0, `R kneeBack ${m.R.kneeBack}`);
  assert.ok(m.L.bend > 40 && m.R.bend > 40, 'knees actually bent');
});

test('leg_gate toes: toe-off foot (pitched down-back) is not toes-backward', { skip: SPARSE_SKIP }, () => {
  const { model, legs } = buildTemplateRig();
  const L = LG.findLegs(model);
  const ref = LG.captureBind(model, L.legs);
  // Plantar-flex the left foot hard (toe-off): toes point down-back.
  legs.Left.foot.rotation.x = 1.1;
  model.updateMatrixWorld(true);
  const m = LG.measure(model, L.legs, ref);
  assert.equal(m.L.toes, 1, 'toe-off foot not judged toes-backward');
});

test('ankle roll: A(Foot) rolls to the knee hinge axis by default, remap opt-in', () => {
  const src = readFileSync(join(ROOT, 'game/js/t3anims.js'), 'utf8');
  assert.match(src, /ankleRoll === false/, 'ankle roll on unless explicitly opted out');
  assert.match(src, /\(ankleAxis = ankleAxis \|\| \{\}\)\[s\] = hinge\[s\];/,
    'roll target is the knee hinge axis (target ankle hinge is knee-parallel)');
  assert.match(src, /a\.dot\(k\) < 0\) a\.negate\(\)/,
    'source ankle axis oriented into the knee axis hemisphere');
  assert.match(src, /ankleHinge === true/,
    'ankle hinge remap stays opt-in (regressed kai/star paired with the roll)');
});

test('rig/texture fix wave: skin cleanup, texture transform, leg helpers', { skip: SPARSE_SKIP }, async () => {
  // Generic skin-weight cleanup wired into createInstance (game +
  // gate share the path), Pantera far-influence standard.
  const assets = readFileSync(join(ROOT, 'game/js/assets.js'), 'utf8');
  assert.match(assets, /cleanSkinWeights\(model\)/, 'cleanup runs at instance creation');
  const { cleanSkinWeights, skinCleanupMode } = await import(join(ROOT, 'game/js/skin-cleanup.js'));
  assert.equal(typeof cleanSkinWeights, 'function');
  assert.equal(skinCleanupMode(), 'prune');
  // KHR_texture_transform carried from GLB to the proof rasterizer
  // (purplerain/negativo quantized-UV exports rendered corner-only).
  const tex = readFileSync(join(ROOT, 'tools/anim/tex_decode.mjs'), 'utf8');
  assert.match(tex, /KHR_texture_transform/, 'tex_decode carries the transform');
  assert.match(tex, /image\/webp|webp/, 'tex_decode handles bf-* WebP textures');
  const clay = readFileSync(join(ROOT, 'tools/anim/clay_render.mjs'), 'utf8');
  assert.match(clay, /mi\.transform/, 'rasterizer applies the transform');
  // Texture family in the dynamic gate (clean must include textures).
  const gate = readFileSync(join(ROOT, 'tools/anim/roster_dynamic_gate.mjs'), 'utf8');
  assert.match(gate, /textureFails/, 'gate has a texture family');
  assert.match(gate, /out\.textureFails/, 'texture fails count against clean');
  // DAZ reverse-IK foot helpers are not the deform foot.
  const model = new THREE.Group();
  const mk = (name, parent, y) => {
    const b = new THREE.Bone(); b.name = name; b.position.y = y;
    (parent || model).add(b); return b;
  };
  const hips = mk('Hips', null, 1);
  for (const s of ['Left', 'Right']) {
    const up = mk(`${s}UpLeg`, hips, 0);
    const leg = mk(`${s}Leg`, up, -0.45);
    mk('footrev' + s[0], leg, -0.4); // helper, listed before real foot
    const foot = mk(`${s}Foot`, leg, -0.45);
    mk(`${s}ToeBase`, foot, -0.05);
  }
  model.updateMatrixWorld(true);
  const L = LG.findLegs(model);
  assert.equal(L.legs.R.foot.name, 'RightFoot');
  assert.equal(L.legs.L.foot.name, 'LeftFoot');
  assert.equal(L.legs.R.toe.name, 'RightToeBase');
});

test('owner 2026-12-22 verdict: pose() rest, frame fix, facing entries', { skip: SPARSE_SKIP }, () => {
  // Pantera/Purple Rain/Negativo good; Charger/Dio/Burger broken.
  // Root cause 1: skeleton.pose() destroyed authored rest in the
  // cleanup/gate path. It must not come back.
  for (const f of ['game/js/skin-cleanup.js', 'tools/anim/roster_dynamic_gate.mjs', 'tools/anim/clay_render.mjs']) {
    const src = readFileSync(join(ROOT, f), 'utf8');
    assert.ok(!/\.skeleton\.pose\(\)/.test(src), `${f} must not call skeleton.pose()`);
  }
  const assets = readFileSync(join(ROOT, 'game/js/assets.js'), 'utf8');
  assert.match(assets, /fixRigFrames\(model\)/, 'frame fix runs at instance creation');
  assert.match(assets, /repairSkeleton\(model\)/, 'skeleton repair runs at instance creation');
  assert.match(assets, /reweightDefectiveSkin\(model\)/, 'reweight runs at instance creation');
  const facing = JSON.parse(readFileSync(join(ROOT, 'game/assets/models/model-facing.json'), 'utf8')).models;
  assert.equal(facing.burger, '-Z', 'burger skeleton facing named after frame fix');
  assert.equal(facing.charger, '-Z', 'charger skeleton facing named after frame fix');
  // Gate shape family catches shatter by width growth vs own rest,
  // not by absolute width (wide stance is not shatter).
  const gate = readFileSync(join(ROOT, 'tools/anim/roster_dynamic_gate.mjs'), 'utf8');
  assert.match(gate, /widthHeightExcess/, 'gate judges width growth vs rest span');
  assert.match(gate, /shardEdgeFrac/, 'gate has shard/streak family');
  // Star material 4 "metal" -> image "metal" is a legitimate diffuse.
  assert.ok(!/rough\|metal\)/.test(gate), 'bare metal diffuse is not wrong-slot');
});

function buildCoreRig(rightArmDown) {
  const model = new THREE.Group();
  const bones = [];
  const B = (name, parent, x, y, z) => {
    const b = new THREE.Bone(); b.name = name; b.position.set(x, y, z);
    (parent || model).add(b); bones.push(b); return b;
  };
  const hips = B('Hips', null, 0, 1.0, 0);
  const spine = B('Spine', hips, 0, 0.12, 0);
  const spine1 = B('Spine1', spine, 0, 0.12, 0);
  const spine2 = B('Spine2', spine1, 0, 0.12, 0);
  const neck = B('Neck', spine2, 0, 0.12, 0);
  B('Head', neck, 0, 0.14, 0);
  for (const s of ['Left', 'Right']) {
    const d = s === 'Left' ? 1 : -1;
    const sh = B(s + 'Shoulder', spine2, d * 0.08, 0.04, 0);
    const arm = B(s + 'Arm', sh, d * 0.14, 0, 0);
    if (rightArmDown && s === 'Right') {
      const fore = B(s + 'ForeArm', arm, 0, -0.68, 0);
      B(s + 'Hand', fore, 0, -0.60, 0);
    } else {
      const fore = B(s + 'ForeArm', arm, d * 0.26, 0, 0);
      B(s + 'Hand', fore, d * 0.24, 0, 0);
    }
    const up = B(s + 'UpLeg', hips, d * 0.10, -0.04, 0);
    const leg = B(s + 'Leg', up, 0, -0.44, 0);
    const foot = B(s + 'Foot', leg, 0, -0.44, 0.03);
    B(s + 'ToeBase', foot, 0, -0.05, 0.12);
  }
  const n = 6000;
  const verts = new Float32Array(n * 3), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
  const idx = new Uint32Array(n);
  for (let i = 0; i < n; i++) {
    verts[i * 3] = (i % 60) / 60 * 1.6 - 0.8; verts[i * 3 + 1] = (i % 97) / 97 * 1.7; verts[i * 3 + 2] = 0;
    si[i * 4] = bones.findIndex((b) => b.name === 'LeftArm'); sw[i * 4] = 1; idx[i] = i;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
  geo.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4));
  geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
  geo.setIndex(new THREE.BufferAttribute(idx, 1));
  const mesh = new THREE.SkinnedMesh(geo, new THREE.MeshBasicMaterial());
  model.add(mesh);
  model.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(bones));
  model.updateMatrixWorld(true);
  return { model, mesh, bones };
}

test('skeleton repair mirrors a ground-hanging arm chain, rest preserved', async () => {
  const { repairSkeleton } = await import(join(ROOT, 'game/js/skeleton-repair.js'));
  const { model, mesh, bones } = buildCoreRig(true);
  const before = bones.map((b, i) => b.matrixWorld.clone().multiply(mesh.skeleton.boneInverses[i]));
  const out = repairSkeleton(model);
  assert.ok(out.repaired >= 2, `repaired ${out.repaired} bones`);
  const pos = (name) => bones.find((b) => b.name === name)
    .getWorldPosition(new THREE.Vector3());
  assert.ok(Math.abs(pos('RightHand').y - pos('LeftHand').y) < 0.01, 'right hand mirrored to left height');
  assert.ok(pos('RightHand').x < -0.6, 'right hand out on the right side');
  bones.forEach((b, i) => {
    const after = b.matrixWorld.clone().multiply(mesh.skeleton.boneInverses[i]);
    after.elements.forEach((v, k) => assert.ok(Math.abs(v - before[i].elements[k]) < 1e-6,
      'boneWorld*inverseBind preserved (rest mesh unchanged)'));
  });
  // Symmetric rig untouched.
  const clean = buildCoreRig(false);
  assert.equal(repairSkeleton(clean.model).repaired, 0, 'symmetric rig not repaired');
});

test('skin reweight rebuilds missing limb bones on defect signature', async () => {
  const { reweightDefectiveSkin } = await import(join(ROOT, 'game/js/skin-reweight.js'));
  const { model, mesh, bones } = buildCoreRig(false);
  const out = reweightDefectiveSkin(model);
  assert.equal(out.reweighted, 1, 'single-bone defect signature reweighted');
  const si = mesh.geometry.attributes.skinIndex, sw = mesh.geometry.attributes.skinWeight;
  const used = new Set();
  for (let i = 0; i < si.count; i++) for (let k = 0; k < 4; k++)
    // Power-3 sharpening (2026-12-23 defaults) makes secondary
    // influences small; population means present, not >1%.
    if (sw.getComponent(i, k) > 0.001) used.add(bones[si.getComponent(i, k)].name);
  for (const name of ['LeftForeArm', 'RightForeArm', 'LeftHand', 'RightHand', 'LeftLeg', 'RightLeg'])
    assert.ok(used.has(name), `${name} populated after reweight`);
});
