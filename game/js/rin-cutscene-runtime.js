/* Western Heart — Rin story cutscene runtime: intro -> Fight 1 BYOU/Zui.
   Pure timeline state machine (no DOM/renderer): arena/game loop feeds dt +
   fighter positions, gets {phase,shot,line,announcer,control} each tick.
   Camera: TekkenCameraDirector prefight/intro event shots ease back into
   live fight framing — cutscene camera settles into fight camera, no cut.
   Canon: docs/RIN-CANON-STORY-20261223.md + RIN-CUTSCENE-INTERACTIONS.
   — Muse Cape */
import { TekkenCameraDirector, fightShot } from './tekken-camera.js';

export const RIN_FIGHT1 = {
  id:'rin-fight1-byou', soul:'BYOU', opponent:'Zui', arena:'liminal-chamber',
  beats:[
    {id:'prologue-card', dur:3.0, cam:'intro', focus:'rin',
     card:'49 DAYS', sub:'A borrowed soul. Then nobody\u2019s.'},
    {id:'face-assembly', dur:3.0, cam:'intro', focus:'rin',
     card:'EYES \u00b7 NOSE \u00b7 MOUTH', sub:'Choose, and be reborn.'},
    {id:'arrival', dur:3.2, cam:'prefight', focus:'zui',
     card:'BYOU', sub:'The sickness he lived.'},
    {id:'line-zui', dur:3.4, cam:'prefight', focus:'zui',
     line:{who:'ZUI', text:'You look like the hangover of a god.'}},
    {id:'line-rin', dur:3.8, cam:'prefight', focus:'rin',
     line:{who:'RIN', text:'You are the sickness I lived. Drink with me or move.'}},
    {id:'stance-lock', dur:2.4, cam:'prefight', focus:'rin',
     card:'RIN vs ZUI', sub:'Liminal chamber'},
    {id:'announcer', dur:2.2, cam:null, focus:null,
     announcer:'ROUND 1', sub:'Camera settles into fight framing'},
    {id:'fight', dur:Infinity, cam:null, focus:null, announcer:'FIGHT', control:true},
  ],
};
export const RIN_FIGHT1_TOTAL = RIN_FIGHT1.beats
  .filter(b=>isFinite(b.dur)).reduce((a,b)=>a+b.dur,0);

export class RinCutsceneRuntime{
  constructor(script=RIN_FIGHT1){
    this.script=script; this.t=0; this.beatIdx=-1;
    this.director=new TekkenCameraDirector(); this.done=false;
  }
  skip(){ this.t=RIN_FIGHT1_TOTAL; } // skip lands on fight, camera continuous
  /** Advance dt seconds. p1=Rin pos, p2=Zui pos {x,y,z}. */
  update(dt,p1={x:-1.6,y:0,z:0},p2={x:1.6,y:0,z:0}){
    this.t+=Math.max(0,dt||0);
    let acc=0, idx=this.script.beats.length-1, beatT=0;
    for(let i=0;i<this.script.beats.length;i++){
      const b=this.script.beats[i];
      if(this.t<acc+b.dur){ idx=i; beatT=this.t-acc; break; }
      acc+=b.dur; beatT=this.t-acc;
    }
    const beat=this.script.beats[idx];
    if(idx!==this.beatIdx){
      this.beatIdx=idx;
      if(beat.cam){
        const focus=beat.focus==='zui'?p2:p1, other=beat.focus==='zui'?p1:p2;
        // blend from current fight framing: no load/black cut
        this.director.trigger(beat.cam,focus,other,fightShot(p1,p2));
        this.director.dur=beat.dur; // shot spans the beat, eases out at end
      }
    }
    const shot=this.director.update(dt,p1,p2);
    this.done=!!beat.control;
    return {phase:beat.id, beatIdx:idx, beatT, t:this.t, shot,
      card:beat.card||null, sub:beat.sub||null, line:beat.line||null,
      announcer:beat.announcer||null, control:!!beat.control,
      arena:this.script.arena, soul:this.script.soul, opponent:this.script.opponent};
  }
}
