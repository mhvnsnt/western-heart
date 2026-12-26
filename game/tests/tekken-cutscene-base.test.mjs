import assert from 'node:assert';
import {SHOTS,RIN_ZUI_BASE_SCENE,shotAt,beatAt,sceneDuration,HELD,RETARGET_LAW} from '../js/tekken-cutscene-base.js';
// facing each other, never both to screen
assert.match(RIN_ZUI_BASE_SCENE.facing.p1,/toward p2/); assert.match(RIN_ZUI_BASE_SCENE.facing.p2,/toward p1/);
// shot grammar coverage
for(const k of ['establishing','otsP1','cuP2','otsP2','cuP1','lowAngle','orbit','fight']) assert.ok(SHOTS[k],k);
// camera actually moves within beats (not static screen-facing)
let moved=0; for(const b of RIN_ZUI_BASE_SCENE.beats){const a=shotAt(b,0),c=shotAt(b,1);
  if(Math.hypot(...a.pos.map((v,i)=>v-c.pos[i]))>0.3) moved++;}
assert.ok(moved>=5,'camera moves in >=5 beats, got '+moved);
// dialogue + QTE + fight handoff
assert.equal(RIN_ZUI_BASE_SCENE.beats.filter(b=>b.line).length,2);
assert.ok(RIN_ZUI_BASE_SCENE.beats.some(b=>b.qte));
assert.equal(RIN_ZUI_BASE_SCENE.beats.at(-1).control,true);
assert.ok(sceneDuration()>12);
assert.equal(beatAt(0).beat.id,'establishing');
assert.equal(HELD.t8CutsceneClipBytes,0); // honest denominator
assert.equal(RETARGET_LAW.solveLocalAgainst,'posed-parent-world');
assert.equal(RETARGET_LAW.zuiYawToFaceP1Deg,-90);
// facing law: yaw maps model +Z forward -> (sin deg,0,cos deg); must be -X toward p1
{const d=RETARGET_LAW.zuiYawToFaceP1Deg*Math.PI/180;
 assert.ok(Math.abs(Math.sin(d)+1)<1e-9 && Math.abs(Math.cos(d))<1e-9,'Zui forward -X toward Rin');
 assert.equal(RETARGET_LAW.rinChanged,false);}
assert.equal(RETARGET_LAW.perFrameRenormalize,false);
console.log('tekken-cutscene-base PASS moved',moved,'dur',sceneDuration());
