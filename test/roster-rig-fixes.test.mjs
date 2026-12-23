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
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
await import(join(ROOT, 'tools/anim/node_game_env.mjs'));
const THREE = await import('three');
const { FULL_ROSTER } = await import(join(ROOT, 'game/js/roster-full.js'));
const F = await import(join(ROOT, 'game/js/fighter.js'));
const T = await import(join(ROOT, 'game/js/t3anims.js'));
const LG = await import(join(ROOT, 'tools/anim/leg_gate.mjs'));

test('madelyn is the test rig, excluded from fighter denominators, material kept', () => {
  const fighters = FULL_ROSTER.filter((f) => !f.testRig);
  assert.equal(FULL_ROSTER.length, 84);
  assert.equal(fighters.length, 83);
  const madelyn = FULL_ROSTER.find((f) => f.id === 'madelyn');
  assert.equal(madelyn.testRig, true);
  assert.equal(madelyn.model, 'madelyn', 'test-rig model material kept, not deleted');
  assert.ok(fighters.every((f) => f.moveset), 'every fighter has a moveset 83/83');
  const select = readFileSync(join(ROOT, 'game/js/select-screen.js'), 'utf8');
  const hidden = select.match(/SELECT_HIDDEN = new Set\(\[([\s\S]*?)\]\)/)[1];
  assert.ok(!hidden.includes("'madelyn'"), 'selectable 84/84 unchanged: madelyn not hidden from select');
  const gate = readFileSync(join(ROOT, 'tools/anim/roster_dynamic_gate.mjs'), 'utf8');
  assert.match(gate, /filter\(\(r\) => !r\.testRig\)/, 'dynamic gate --all excludes test rigs');
  assert.match(gate, /fps = 60/, 'dynamic gate defaults to 60 Hz frame audit');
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

test('leg_gate facing: toe direction wins over foot centroid, knee bend is not knee-back', () => {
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

test('leg_gate toes: toe-off foot (pitched down-back) is not toes-backward', () => {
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

test('rig/texture fix wave: skin cleanup, texture transform, leg helpers', async () => {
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
