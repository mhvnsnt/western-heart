import assert from 'node:assert';
import {fightShot,eventShot,TekkenCameraDirector,CAM_STATES} from '../js/tekken-camera.js';
const p1={x:-1.5,y:0,z:0},p2={x:1.5,y:0,z:0};
// framing: midpoint, span zoom, wall clamp, FOV widen at cap
let s=fightShot(p1,p2); assert.equal(s.look.x,0); assert.ok(s.pos.z>6);
assert.ok(fightShot({x:-4,y:0},{x:4,y:0}).pos.z>s.pos.z);
assert.ok(fightShot({x:20,y:0},{x:22,y:0}).look.x<=7.2);
assert.ok(fightShot({x:-9,y:0},{x:9,y:0}).fov>45);
// side switch flips bias without moving look target
assert.equal(fightShot(p2,p1).side,-1);
// KO slow-mo then recover; throw/wall/prefight/intro/outro shots exist
assert.ok(eventShot('ko',p1,p2,0).timescale<0.3);
assert.ok(eventShot('ko',p1,p2,1).timescale>0.95);
for(const k of ['throw','wall','intro','outro','prefight'])assert.ok(eventShot(k,p1,p2,0.5),k);
assert.equal(eventShot('nope',p1,p2,0),null);
// director: event blends in, eases back to fight, unknown rejected
const d=new TekkenCameraDirector();
assert.equal(d.trigger('nope',p1,p2),false);
assert.equal(d.trigger('ko',p1,p2,fightShot(p1,p2)),true);
let mid=d.update(0.4,p1,p2); assert.equal(mid.state,'ko'); assert.ok(mid.timescale<1);
let end=d.update(3,p1,p2); assert.equal(end.state,'fight'); assert.equal(end.timescale,1);
// replay cuts cycle deterministically with a slow close cut
const r=[0,2.5,5,7.5].map(t=>d.replayShot(p1,p2,t).cut);
assert.deepEqual(r,[0,1,2,3]); assert.ok(d.replayShot(p1,p2,7.5).timescale<1);
assert.equal(CAM_STATES.length,8);
console.log('tekken-camera PASS');
