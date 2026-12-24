import assert from 'node:assert';
import { RinCutsceneRuntime, RIN_FIGHT1, RIN_FIGHT1_TOTAL } from '../js/rin-cutscene-runtime.js';
const p1={x:-1.6,y:0,z:0}, p2={x:1.6,y:0,z:0};
assert.equal(RIN_FIGHT1.soul,'BYOU'); assert.equal(RIN_FIGHT1.opponent,'Zui');
assert.ok(RIN_FIGHT1_TOTAL>18 && RIN_FIGHT1_TOTAL<26, 'intro ~21s');
const rt=new RinCutsceneRuntime(); const phases=[]; let last=null, maxJump=0, prev=null;
for(let t=0;t<RIN_FIGHT1_TOTAL+2;t+=1/30){
  const s=rt.update(1/30,p1,p2); last=s;
  if(!phases.includes(s.phase)) phases.push(s.phase);
  if(prev) maxJump=Math.max(maxJump,Math.hypot(s.shot.pos.x-prev.pos.x,s.shot.pos.y-prev.pos.y,s.shot.pos.z-prev.pos.z));
  prev=s.shot;
  if(s.phase==='line-zui') assert.match(s.line.text,/hangover of a god/);
  if(s.phase==='line-rin') assert.match(s.line.text,/sickness I lived/);
}
assert.deepEqual(phases,['prologue-card','face-assembly','arrival','line-zui','line-rin','stance-lock','announcer','fight']);
assert.equal(last.control,true); assert.equal(last.announcer,'FIGHT');
assert.equal(last.shot.state,'fight','camera settles into fight framing');
assert.ok(maxJump<0.6,'no camera cut/teleport, max per-frame jump '+maxJump.toFixed(3));
const rt2=new RinCutsceneRuntime(); rt2.skip();
assert.equal(rt2.update(0.01,p1,p2).control,true,'skip lands in fight');
console.log('rin-cutscene-runtime PASS phases='+phases.length+' total='+RIN_FIGHT1_TOTAL.toFixed(1)+'s maxCamJump='+maxJump.toFixed(3));
