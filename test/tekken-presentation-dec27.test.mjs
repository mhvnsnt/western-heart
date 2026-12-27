import assert from 'node:assert';
import {
  PRESENTATION_SCOPE, selectBroadcastShot, cameraCutAllowed,
  highFallTrack, shakeScale, interiorCameraClamp, replayTarget,
  tekkenIntroPlan, crowdProfile, broadcastLightingProfile,
  ropeSpringStep, infernoAdd, infernoFlameHeight, infernoFinishReady,
  weaponAction, hazardDamage,
} from '../game/js/tekken-presentation.js';

// Scope lock: Tekken style, no broadcast-wrestling entrances/crowd/controls change
assert.equal(PRESENTATION_SCOPE.style, 'tekken');
assert.equal(PRESENTATION_SCOPE.controlsChanged, false);
assert.equal(PRESENTATION_SCOPE.broadcastEntrances, false);
assert.equal(crowdProfile('tekken').density, 0);
assert.ok(crowdProfile('wrestling-ring').density <= 0.15);

// Broadcast selection + cuts
assert.equal(selectBroadcastShot({}), 'tekken-wide');
assert.equal(selectBroadcastShot({ arenaKind: 'cage' }), 'cage-broadcast-outside');
assert.equal(selectBroadcastShot({ arenaKind: 'cage', closeCut: true }), 'cage-close-inside');
assert.equal(selectBroadcastShot({ airHeight: 3 }), 'high-fall-track');
assert.equal(selectBroadcastShot({ event: 'intro' }), 'tekken-intro');
assert.equal(cameraCutAllowed({ event: 'ko', shotAge: 2 }), true);
assert.equal(cameraCutAllowed({ event: 'ko', shotAge: 2, activeExchange: true }), false);
assert.equal(cameraCutAllowed({ event: 'fight', shotAge: 9 }), false);
assert.equal(highFallTrack(0, 1), null);
assert.ok(highFallTrack(0, 4).lookY > 2);
assert.equal(shakeScale('low'), 0.45);
assert.deepEqual(
  interiorCameraClamp({ x: 99, y: 99, z: -99 }, { minX: -4, maxX: 4, minZ: -4, maxZ: 4 }),
  { x: 3.45, y: 3.45, z: -3.45 });
assert.equal(replayTarget([
  { id: 'ghost', visible: false, lastImpactAt: 99 },
  { id: 'a', lastImpactAt: 5 }, { id: 'b', lastImpactAt: 9 },
]).id, 'b');

// Tekken intro, no entrance
const intro = tekkenIntroPlan('pantera', 'tobi', [['tobi', 'pantera']]);
assert.equal(intro.type, 'special-interaction');
assert.equal(intro.entrance, false);
assert.equal(tekkenIntroPlan('a', 'b').type, 'intro-poses');

// broadcast-wrestling lighting + rope physics
assert.ok(broadcastLightingProfile('cage').keyIntensity > broadcastLightingProfile('tekken').keyIntensity);
let rope = { x: 0, v: 0 };
rope = ropeSpringStep(rope, 1 / 60, -3); // body driven into ropes
assert.ok(rope.x < 0);
for (let i = 0; i < 30; i++) rope = ropeSpringStep(rope, 1 / 60);
assert.ok(Math.abs(rope.x) < 0.5, 'rope settles, damped');

// Inferno hazard
assert.equal(infernoAdd(0, 'light'), 1);
assert.equal(infernoAdd(90, 'signature'), 100);
assert.ok(infernoFlameHeight(100) > infernoFlameHeight(0));
assert.equal(infernoFinishReady(100, true, true), true);
assert.equal(infernoFinishReady(99, true, true), false);

// Weapons on Tekken inputs
assert.equal(weaponAction({ context: 'chair', input: '1+2' }), 'pickup-chair');
assert.equal(weaponAction({ context: 'ladder', input: '1+2' }), 'climb-ladder');
assert.equal(weaponAction({ context: 'table', input: '1+2' }), 'setup-table');
assert.equal(weaponAction({ context: 'thumbtacks', input: '1+2' }), 'pour-thumbtacks');
assert.equal(weaponAction({ holding: 'chair', input: '1' }), 'weapon-swing');
assert.equal(weaponAction({ onLadder: true, atLadderTop: true, input: 'f+4' }), 'ladder-dive');
assert.equal(weaponAction({ onLadder: true, atLadderTop: true, input: '1+2' }), 'ladder-top-grapple');
assert.equal(weaponAction({ context: 'top-rope', input: 'f+3' }), 'diving-attack');
assert.ok(hazardDamage('table-slam') > hazardDamage('chair-hit'));

console.log('tekken-presentation-dec27: all pass');
