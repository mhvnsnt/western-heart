/* ============================================================
   WESTERN HEART — Tekken-style fight camera director (clean-room)
   Pure shot solver: no renderer/DOM/THREE, unit-testable.
   Behavior modeled from public/observable Tekken 7/8 camera
   grammar + held fight-camera-math.js rules. No proprietary
   camera data/code. Arena (scene.js) keeps owning the live
   camera; this director returns a shot {pos,look,fov,timescale,
   shake,state} the arena can blend toward, and event shots
   (throw/wall/KO/intro/outro/pre-fight/replay) ease back into
   the standard fight framing so cutscene -> fight is continuous.
   ============================================================ */
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const V=(x=0,y=0,z=0)=>({x,y,z});
const lerpV=(a,b,t)=>V(lerp(a.x,b.x,t),lerp(a.y,b.y,t),lerp(a.z,b.z,t));

export const CAM_STATES=['fight','throw','wall','ko','replay','intro','outro','prefight'];
export const CAM_EVENTS={
  throw:{dur:1.6,dist:4.6,height:1.35,fov:38,timescale:0.85,orbit:0.55},
  wall:{dur:0.9,dist:5.4,height:1.5,fov:42,timescale:0.7,orbit:0.3},
  ko:{dur:2.6,dist:4.2,height:1.25,fov:36,timescale:0.22,orbit:0.8},
  intro:{dur:3.2,dist:5.0,height:1.45,fov:40,timescale:1,orbit:0.9},
  outro:{dur:3.0,dist:4.8,height:1.4,fov:39,timescale:1,orbit:-0.7},
  prefight:{dur:4.0,dist:5.6,height:1.55,fov:41,timescale:1,orbit:0.45},
};

/** Standard Tekken framing: midpoint tracking, span dolly, side-aware. */
export function fightShot(p1,p2,o={}){
  const groundY=o.groundY??0, wall=o.wallDistance??8.4;
  const midX=clamp((p1.x+p2.x)/2,-(wall-1.2),wall-1.2);
  const span=Math.abs(p2.x-p1.x), depth=Math.abs((p2.z??0)-(p1.z??0));
  const air=Math.max(0,Math.max(p1.y??groundY,p2.y??groundY)-groundY);
  const dist=clamp(5.4+span*0.62+depth*0.5,6.2,10.5);       // zoom out with span
  const fov=dist>=10.5?clamp(45+(span-7)*3,45,68):45;        // widen FOV at cap, never through wall
  const side=(p2.x-p1.x)>=0?1:-1;                            // side-switch flips orbit bias, no snap
  return {state:'fight',pos:V(midX+side*span*0.06,groundY+1.75+air*0.45,dist),
    look:V(midX,groundY+1.0+air*0.25,0),fov,timescale:1,shake:0,span,side};
}

/** Event shot anchored on the acting/winning fighter, orbiting in. */
export function eventShot(kind,focus,other,t,o={}){
  const e=CAM_EVENTS[kind]; if(!e) return null;
  const k=ease(t), groundY=o.groundY??0;
  const ang=e.orbit*(k-0.5), dist=lerp(e.dist+1.6,e.dist,k);
  const dir=(other&&other.x<focus.x)?-1:1;
  return {state:kind,
    pos:V(focus.x+Math.sin(ang)*dist*dir,groundY+e.height+0.25*(1-k),Math.cos(ang)*dist),
    look:V(focus.x,groundY+1.05,focus.z??0),
    fov:lerp(45,e.fov,k),
    // KO: hard slow-mo on impact then recover; throw/wall: brief dip
    timescale:kind==='ko'?lerp(e.timescale,1,clamp((t-0.55)/0.45,0,1)):e.timescale,
    shake:kind==='ko'?(1-k)*0.35:kind==='wall'?(1-k)*0.22:0};
}

export class TekkenCameraDirector{
  constructor(){this.state='fight';this.t=0;this.dur=0;this.focus=null;this.other=null;this._from=null;}
  /** Queue an event shot; returns false for unknown kinds. */
  trigger(kind,focus,other,fromShot){
    if(!CAM_EVENTS[kind])return false;
    this.state=kind;this.t=0;this.dur=CAM_EVENTS[kind].dur;
    this.focus=focus;this.other=other;this._from=fromShot||null;return true;
  }
  /** Advance; always returns a shot. Event shots blend in from the
      previous fight shot and ease back out to live fight framing. */
  update(dt,p1,p2,o={}){
    const fight=fightShot(p1,p2,o);
    if(this.state==='fight')return fight;
    this.t+=Math.max(0,dt||0);
    const u=this.dur>0?this.t/this.dur:1;
    if(u>=1){this.state='fight';return fight;}
    const ev=eventShot(this.state,this.focus||p1,this.other||p2,clamp(u,0,1),o);
    const inK=ease(clamp(u/0.22,0,1)), outK=ease(clamp((u-0.78)/0.22,0,1));
    let shot=ev;
    if(this._from&&inK<1)shot={...ev,pos:lerpV(this._from.pos,ev.pos,inK),
      look:lerpV(this._from.look,ev.look,inK),fov:lerp(this._from.fov,ev.fov,inK)};
    if(outK>0)shot={...shot,pos:lerpV(shot.pos,fight.pos,outK),
      look:lerpV(shot.look,fight.look,outK),fov:lerp(shot.fov,fight.fov,outK),
      timescale:lerp(shot.timescale,1,outK),shake:shot.shake*(1-outK)};
    return shot;
  }
  /** Replay angles: deterministic orbit cuts around the action. */
  replayShot(p1,p2,time,o={}){
    const cut=Math.floor(Math.max(0,time)/2.5)%4, base=fightShot(p1,p2,o);
    const angs=[0,0.65,-0.65,0.3], dists=[1,0.72,0.72,0.55];
    const a=angs[cut], d=base.pos.z*dists[cut];
    return {...base,state:'replay',cut,
      pos:V(base.look.x+Math.sin(a)*d,base.pos.y+(cut===3?0.7:0),Math.cos(a)*d),
      fov:cut===3?34:42,timescale:cut===3?0.35:1};
  }
}
export const _internals={clamp,lerp,ease};
