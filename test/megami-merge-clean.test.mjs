/* Megami merge-clean (owner Dec 26, 2026): So Real model/hair/clothes/walk
   on top as default, ALL Western Heart Megami moveset/Jun bank/fight
   stance preserved underneath. Regression gates:
   - MegamiWalk fills the Jun bank's missing walkFwd slot (gap-fill only)
   - megami-attire2 carries the same retarget profile as attire1
   - Jun stance is never overridden by the embedded idle
   Muse Fringe */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyEmbeddedSlots, EMBEDDED_SLOT_CLIPS, retargetProfileFor } from '../game/js/t3anims.js';

function fakeClip(name) {
  return {
    name,
    userData: {},
    clone() { return fakeClip(this.name); },
  };
}

test('MegamiWalk fills missing walkFwd on default and both attires', () => {
  for (const key of ['megami', 'megami-attire1', 'megami-attire2']) {
    const clips = { stance: fakeClip('stance'), walkBack: fakeClip('walkBack') };
    applyEmbeddedSlots(key, clips, { MegamiWalk: fakeClip('MegamiWalk'), MegamiIdle: fakeClip('MegamiIdle') });
    assert.ok(clips.walkFwd, key + ' walkFwd filled');
    assert.equal(clips.walkFwd.name, 'walkFwd');
    assert.equal(clips.walkFwd.userData.loop, true);
    assert.equal(clips.walkFwd.userData.embeddedSlot, 'MegamiWalk');
    // Jun fight stance + walkBack untouched; idle never replaces stance
    assert.equal(clips.stance.name, 'stance');
    assert.equal(clips.walkBack.name, 'walkBack');
  }
});

test('embedded slot fill never overrides a bank clip', () => {
  const bankWalk = fakeClip('bankWalkFwd');
  const clips = { walkFwd: bankWalk };
  applyEmbeddedSlots('megami', clips, { MegamiWalk: fakeClip('MegamiWalk') });
  assert.equal(clips.walkFwd, bankWalk);
});

test('unknown model / missing embedded clip is a no-op', () => {
  const clips = { stance: fakeClip('stance') };
  applyEmbeddedSlots('pantera', clips, { MegamiWalk: fakeClip('MegamiWalk') });
  assert.equal(clips.walkFwd, undefined);
  applyEmbeddedSlots('megami', clips, {});
  assert.equal(clips.walkFwd, undefined);
  assert.deepEqual(Object.keys(EMBEDDED_SLOT_CLIPS).sort(),
    ['megami', 'megami-attire1', 'megami-attire2']);
});

test('megami-attire2 retarget profile matches attire1 (Jun bank corrections)', () => {
  const a1 = retargetProfileFor('megami-attire1');
  const a2 = retargetProfileFor('megami-attire2');
  assert.ok(a2, 'attire2 profile exists');
  assert.deepEqual(a2, a1);
  assert.equal(a2.bankYawDeg, -90);
  assert.deepEqual(a2.bankYawBanks, ['jun']);
});
