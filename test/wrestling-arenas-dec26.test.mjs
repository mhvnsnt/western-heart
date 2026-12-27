// Western Heart wrestling arenas (18) closer inspection/upgrade gate,
// Dec 26 2026 — Muse Fringe. Source-reading gate (stages.js imports
// three via the game importmap); visual proof is the labeled in-engine
// capture set in the lane report. No FightMan involved.
import { test } from 'node:test';
import assert from 'node:assert';
import { readFileSync } from 'node:fs';

const stages = readFileSync(new URL('../game/js/stages.js', import.meta.url), 'utf8');
const scene = readFileSync(new URL('../game/js/scene.js', import.meta.url), 'utf8');
const { cageWallOpacity, cageCameraCollisionZ, CAGE_NEAR_WALL_OPACITY } =
  await import('../game/js/fight-camera-math.js');

const RINGS = ['nm-raw','nm-smackdown','nm-royal-rumble','nm-wrestlemania',
  'nm-king-of-the-ring','nm-summerslam','nm-survivor-series','nm-backlash',
  'nm-armageddon','nm-no-mercy'];
const BACKSTAGE = ['nm-bar','nm-boiler-room','nm-hallway','nm-locker-room',
  'nm-parking-lot','nm-lobby-glb'];

test('all 18 wrestling arenas registered (10 rings + cage + 6 backstage + cape)', () => {
  for (const id of [...RINGS, 'nm-cage', ...BACKSTAGE, 'cape-jones-arena'])
    assert.ok(stages.includes(`'${id}'`), id);
});

test('exposure grade per NM arena, wired in scene setStage', () => {
  for (const id of [...RINGS, 'nm-cage', ...BACKSTAGE])
    assert.match(stages, new RegExp(`'${id}': 1\\.|'${id}': 2\\.`), id);
  assert.match(scene, /applyGrade\(this, def\)/);
});

test('ring broadcast camera + cage outside/elevated distance', () => {
  assert.match(stages, /s\.camDist = 9\.6; s\.camHeight = 3\.6; s\.camLookY = 0\.65/);
  assert.match(stages, /\['nm-cage', 10\.4, false, 0\]/);
  assert.match(stages, /s\.camHeight = 5\.2; s\.camLookY = 0\.8/);
  assert.match(scene, /camHeight/);
  assert.match(scene, /SNAP the camera/);
});

test('cage VISIBLE all four walls, front never ghosted (owner Dec 26 23:06)', () => {
  // The ghost-cutaway front wall read as "cage removed" — banned.
  assert.doesNotMatch(stages, /wall\.userData\.occluder/);
  assert.doesNotMatch(stages, /occluder cutaway/);
  assert.match(stages, /steel-cage-wall-\$\{side\}/);
  assert.match(stages, /\[C \* 2, CH, 0, C, 0, 'front'\]/);
  // Chainlink that reads at broadcast distance, fighters through it.
  assert.match(stages, /t\.repeat\.set\(10, 5\)/);
  assert.match(stages, /wire\('rgba\(205,216,230,1\)', 1\.7\)/);
  assert.match(stages, /opacity: 1, side: THREE\.DoubleSide/);
  assert.match(stages, /emissiveMap: linkTex/);
  // Frame structure: beams, sills, mid-rails, corner posts, mullions.
  for (const n of ['steel-cage-top-beam', 'steel-cage-sill', 'steel-cage-mid-rail',
      'steel-cage-corner-post', 'steel-cage-panel-mullion'])
    assert.ok(stages.includes(n), n);
  assert.doesNotMatch(stages, /BoxGeometry\(C \* 2 \+ 0\.3, 0\.18, C \* 2 \+ 0\.3\)/);
});

test('ring kit: canvas PBR, apron border, turnbuckle pads, per-show ropes, spot', () => {
  assert.match(stages, /pbrMaterial\('fabric', \{ detail: true, repeat: 3, tint: '#ddd6c8'/);
  assert.match(stages, /const apron = new THREE\.Mesh/);
  assert.match(stages, /Turnbuckle pads/);
  assert.match(stages, /'nm-wrestlemania': \['#c09a28'/);
  assert.match(stages, /new THREE\.SpotLight\(0xfff2e0, 170/);
});

test('crowd tiered with entrance aisle gap, bowl gap at back', () => {
  assert.match(stages, /r: 15\.1, y: 5\.1/);
  assert.match(stages, /if \(i === 12\) continue/);
  assert.match(stages, /Math\.PI \+ 0\.28, Math\.PI \* 2 - 0\.56/);
});

test('backstage poses + per-room interior light + parking sodium', () => {
  for (const id of BACKSTAGE)
    assert.match(stages, new RegExp(`\\['${id}', \\[`), id);
  assert.match(stages, /'nm-hallway': 6/);
  assert.match(stages, /PointLight\(0xffa040, 42/);
});

test('walls/floors/pillars classify concrete, not diamond-plate metal', () => {
  assert.match(stages, /wall\|ceiling\|floor\|pillar\|column/);
});

test('cage camera WWE 2K way: outside broadcast, near chainlink eased not removed', () => {
  // Broadcast camera outside front wall: front eases to floor, rest full.
  assert.equal(cageWallOpacity(0, 10.4, 'front'), CAGE_NEAR_WALL_OPACITY);
  assert.ok(CAGE_NEAR_WALL_OPACITY >= 0.55, 'cage never reads removed');
  for (const side of ['back', 'left', 'right'])
    assert.equal(cageWallOpacity(0, 10.4, side), 1, side);
  // Close camera inside the cage: nothing eases.
  for (const side of ['front', 'back', 'left', 'right'])
    assert.equal(cageWallOpacity(0, 3.0, side), 1, side);
  // Camera collision: never in the fence plane.
  assert.equal(cageCameraCollisionZ(4.7), 5.25);
  assert.equal(cageCameraCollisionZ(10.4), 10.4);
  assert.equal(cageCameraCollisionZ(3.0), 3.0);
  // Wiring: per-wall material, cageWall tag, scene ease + collision.
  assert.match(stages, /wallMat\.clone\(\)/);
  assert.match(stages, /wall\.userData\.cageWall = side/);
  assert.match(scene, /cageWallOpacity\(/);
  assert.match(scene, /cageCameraCollisionZ\(this\.camera\.position\.z, half\)/);
  assert.match(scene, /w\.visible = true/);
});
