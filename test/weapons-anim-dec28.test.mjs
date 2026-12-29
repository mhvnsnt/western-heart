// Weapons-anim pose/slot gate (Dec 28). Pure module only.
// Owner defect: table/ladder float in front, setup/climb statue
// arms down no grip. Signed Muse Fringe.
import assert from 'node:assert';
import { WEAPON_ANIM_SLOTS, weaponPoseFor, carriedSeat }
  from '../game/js/weapons-anim.js';

const fighter = (over = {}) => ({ root: { position: { x: 0, y: 0, z: 0 } },
  facing: 1, vx: 0, ...over });
const state = (props = []) => ({ props });

// Every owner-named action has a slot; source status honest.
for (const k of ['pickup','retrieve','carry','setup-table','lean-table',
  'setup-ladder','climb-ladder','open-chair','pour','swing'])
  assert.ok(WEAPON_ANIM_SLOTS[k], `slot ${k}`);
// 154/155 rope climb is verified but NOT ladder climb; 843 not setup.
// Verified carry/setup/climb source rows: 0/183, slots stay empty.
assert.equal(WEAPON_ANIM_SLOTS['climb-rope'].source.status, 'verified-decoded');
assert.equal(WEAPON_ANIM_SLOTS['climb-ladder'].source.motion, null);
assert.equal(WEAPON_ANIM_SLOTS['setup-ladder'].source.motion, null);
assert.equal(WEAPON_ANIM_SLOTS['lean-table'].source.status,
  'verified-paired-not-setup');
assert.equal(WEAPON_ANIM_SLOTS.carry.source.motion, null);

// Setup: clip scrubbed across action (cannot clamp = no statue),
// hands on near edge and rising with unfold, prop from busy.prop.
const table = { id: 'table', x: 1.15, z: 0 };
const busy = { kind: 'setup-table', t: 0.55, dur: 1.1, prop: table };
const f1 = fighter({ _whBusy: busy });
const p1 = weaponPoseFor(state([table]), f1);
assert.equal(p1.clip, 'grab'); assert.equal(p1.scrub, 0.5);
assert.equal(p1.prop, 'table');
assert.ok(p1.handR[0] > 0.3 && p1.handR[0] < 0.5, 'hand reach within arm length');
assert.ok(Math.abs(p1.handR[2]) <= 0.34, 'hand inside table width');
busy.t = 0; const lo = weaponPoseFor(state([table]), f1).handR[1];
busy.t = 1.1; const hi = weaponPoseFor(state([table]), f1).handR[1];
assert.ok(hi > lo + 0.15, `hands rise with setup ${lo}->${hi}`);

// Lean: hands point at the diagonal corner prop, not straight ahead.
const leanBusy = { kind: 'lean-table', t: 0.45, dur: 0.9,
  prop: { id: 'table', x: 3.05, z: 3.05 } };
const fLean = fighter({ _whBusy: leanBusy });
fLean.root.position = { x: 2.6, y: 0, z: 2.6 };
const pLean = weaponPoseFor(state(), fLean);
assert.ok(pLean.handR[0] > 2.6 && pLean.handR[2] > 2.2, 'lean hands toward corner');

// Carry: walk clip while moving, stance idle, seat at hands not +0.85.
const f2 = fighter({ vx: 1.2 });
const carried = { id: 'ladder', holder: f2, state: 'carried' };
const p2 = weaponPoseFor(state([carried]), f2);
assert.equal(p2.clip, 'walkFwd');
assert.ok(carriedSeat(f2, 'ladder').x < 0.55, 'seat not floating front');
assert.ok(Math.abs(p2.handR[0] - carriedSeat(f2, 'ladder').x) < 0.15,
  'hand within 0.15m of carried seat');
f2.vx = 0;
assert.equal(weaponPoseFor(state([carried]), f2).clip, 'stance');
f2.vx = -1.2;
assert.equal(weaponPoseFor(state([carried]), f2).clip, 'walkBack');

// Climb: hands/feet alternate rungs, never both frozen symmetric.
const f3 = fighter({ _whOnLadder: { x: 0.42, z: 0 } });
f3.root.position.y = 0.62;
const p3 = weaponPoseFor(state(), f3);
assert.notEqual(p3.handR[1], p3.handL[1]);
assert.notEqual(p3.footR[1], p3.footL[1]);
assert.ok(Math.abs(p3.handR[0] - 0.42) < 0.3, 'hands on ladder face');

// Pickup/open-chair/pour scrub crouch; retrieve loops crouchHold.
for (const [kind, clip] of [['pickup','crouch'],['open-chair','crouch'],
  ['pour','crouch'],['retrieve','crouchHold'],['setup-ladder','grab']]) {
  const f = fighter({ _whBusy: { kind, t: 0.2, dur: 0.8,
    prop: { id: 'chair', x: 0.6, z: 0 } } });
  assert.equal(weaponPoseFor(state(), f).clip, clip, kind);
}

// No weapon = no pose (Tekken core untouched).
assert.equal(weaponPoseFor(state(), fighter()), null);
console.log('weapons-anim-dec28: PASS (slots honest system 0/9, swing source decoded, scrub, hands on prop, carry seat, climb rungs, lean direction)');
