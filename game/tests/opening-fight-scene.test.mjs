import assert from 'node:assert';
import {OPENING_FIGHT_SCENE,OPENING_REGISTRY,openingFor,RIN_ZUI_OPENING,coverage,openingDuration,TIMING_CAMERA_LOCK}
  from '../js/opening-fight-scene.js';
assert.equal(OPENING_FIGHT_SCENE.kind,'opening-fight-scene');
assert.equal(OPENING_FIGHT_SCENE.distinctFrom,'story-movie-cutscene');
assert.equal(OPENING_FIGHT_SCENE.render.pointSplat,false);
assert.equal(OPENING_FIGHT_SCENE.render.cleanMeshPBR,true);
assert.equal(OPENING_FIGHT_SCENE.flow.before,'round-1-control');
const c=coverage(); assert.equal(c.fighters,83); assert.equal(c.universalWired,83);
assert.equal(c.bespoke,2); assert.equal(c.bespokeOwed,81);
assert.ok(!('madelyn' in OPENING_REGISTRY),'Madelyn test rig excluded');
for(const id of Object.keys(OPENING_REGISTRY)){
  const s=openingFor(id,'rin'); assert.equal(s.beats.at(-1).control,true);
  assert.ok(openingDuration(s)>10);
}
assert.equal(RIN_ZUI_OPENING.beats[1].line.who,'zui');
assert.match(RIN_ZUI_OPENING.beats[2].line.text,/sickness I lived/);
assert.throws(()=>openingFor('rin','nobody'));
// Timing/camera lock: exact approved beats/shots, no silent change.
assert.equal(TIMING_CAMERA_LOCK.locked,true);
assert.ok(Math.abs(openingDuration(RIN_ZUI_OPENING)-14.0)<1e-9);
assert.deepEqual(RIN_ZUI_OPENING.beats.map(b=>[b.dur,b.shot,b.shotTo||'fight']),
  TIMING_CAMERA_LOCK.beats);
assert.deepEqual(Object.keys(OPENING_FIGHT_SCENE.shots),
  ['establishing','otsP1','cuP2','otsP2','cuP1','lowAngle','orbit','fight']);
assert.equal(TIMING_CAMERA_LOCK.proofFrames,166);
assert.ok(Math.abs(TIMING_CAMERA_LOCK.proofSeconds-13.8333333333)<1e-9);
console.log('opening-fight-scene PASS',c,'timing/camera lock 14.0s beats / 13.833s proof');
// Owner 2026-12-24: Rin locked aura + most recent approved ooze in opening, runtime not baked.
assert.equal(RIN_ZUI_OPENING.effects.p1.aura.locked,true);
assert.equal(RIN_ZUI_OPENING.effects.p1.aura.expand,0.012);
assert.equal(RIN_ZUI_OPENING.effects.p1.aura.particles,900);
assert.equal(RIN_ZUI_OPENING.effects.p1.aura.bakedIntoModel,false);
assert.equal(RIN_ZUI_OPENING.effects.p1.ooze.locked,true);
assert.equal(RIN_ZUI_OPENING.effects.p1.ooze.topTeethCollision,true);
assert.equal(RIN_ZUI_OPENING.effects.p1.ooze.bakedIntoModel,false);
assert.equal(RIN_ZUI_OPENING.effects.p2,null);
console.log('rin aura+ooze opening PASS');
