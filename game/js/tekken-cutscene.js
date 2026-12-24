/* Western Heart — Tekken/Tekken 8-style cutscene system (clean-room).
   Owner: cutscenes with actual 3D models; pull everything Tekken uses to
   make cutscenes before starting. Systems: camera director, facial/FACS,
   lip-sync visemes, body anim layers, lighting rig, post, dialogue/
   subtitles, QTE prompts, seamless cutscene->fight transition, skip.
   No proprietary Tekken data; parameters from held/community knowledge.
   — Muse Cape */
import { TekkenCameraDirector, fightShot } from './tekken-camera.js';

// Denominator: 12 cutscene systems. status: wired|partial|missing (honest).
export const CUTSCENE_SYSTEMS = [
  {id:'camera',        status:'wired',   note:'TekkenCameraDirector intro/prefight/throw/wall/KO/outro, blend to fight framing'},
  {id:'facial-facs',   status:'partial', note:'Rin FACS morphs+jaw/tongue/corners baked; roster facial rigs 0/83 audited'},
  {id:'lip-sync',      status:'wired',   note:'viseme track from dialogue text/timing below; audio-driven owed (no voice lines recorded)'},
  {id:'body-anim',     status:'partial', note:'stance/idle clips layered under dialogue; bespoke cutscene body acting per scene owed'},
  {id:'lighting',      status:'wired',   note:'3-point + rim rig descriptor per beat, arena-matched'},
  {id:'post',          status:'partial', note:'letterbox/vignette/ACES descriptor; DOF/motion-blur engine hookup owed'},
  {id:'dialogue',      status:'wired',   note:'lines, subtitles, speaker focus, timing'},
  {id:'qte',           status:'wired',   note:'prompt windows + success/fail branch ids (Tekken story QTE grammar)'},
  {id:'transition',    status:'wired',   note:'camera eases into live fight framing, control handoff, no load cut'},
  {id:'skip',          status:'wired',   note:'skip lands in fight, camera continuous'},
  {id:'announcer',     status:'partial', note:'ROUND/FIGHT cards wired; announcer audio clips exist, cutscene cue hookup owed'},
  {id:'voice',         status:'missing', note:'no recorded voice lines; never TTS for owner lines'},
];
export const cutsceneCoverage = () => {
  const c={wired:0,partial:0,missing:0,total:CUTSCENE_SYSTEMS.length};
  for(const s of CUTSCENE_SYSTEMS) c[s.status]++; return c;
};

// --- Lip-sync: grapheme->viseme (Preston Blair set), timed across line ---
const VISEME = {a:'A',e:'E',i:'I',o:'O',u:'U',m:'M',b:'M',p:'M',f:'F',v:'F',
  t:'T',d:'T',s:'S',z:'S',l:'L',r:'R',w:'W',y:'Y',k:'K',g:'K',n:'N',h:'H'};
export function visemeTrack(text, dur){
  const chars=[...text.toLowerCase()].filter(c=>/[a-z]/.test(c));
  if(!chars.length||dur<=0) return [{t:0,viseme:'REST',jaw:0}];
  return chars.map((c,i)=>{ const v=VISEME[c]||'REST';
    return {t:+(dur*i/chars.length).toFixed(3), viseme:v,
      jaw:{A:.9,O:.8,E:.45,I:.3,U:.6,W:.5}.hasOwnProperty(v)?{A:.9,O:.8,E:.45,I:.3,U:.6,W:.5}[v]:.18}; });
}
export function jawAt(track,t){ // smooth jaw openness 0..1 for facial rig
  if(!track.length) return 0; let cur=track[0];
  for(const k of track){ if(k.t<=t) cur=k; else break; } return cur.jaw;
}

// --- Lighting/post rigs (Tekken story: key/rim/fill, arena practicals) ---
export const LIGHT_RIGS = {
  liminal:{key:[1,.97,.92,3.2],rim:[.55,.65,1,2.4],fill:[.8,.85,1,.7],ambient:.25},
  inferno:{key:[1,.55,.3,3.6],rim:[1,.3,.1,2.8],fill:[.4,.2,.15,.5],ambient:.18},
  atlantis:{key:[.6,.85,1,3.0],rim:[.2,.9,.85,2.2],fill:[.3,.5,.7,.8],ambient:.3},
  jungle:{key:[1,.95,.8,3.4],rim:[.5,1,.6,2.0],fill:[.5,.7,.5,.6],ambient:.35},
  stormShip:{key:[.85,.9,1,2.6],rim:[.4,.5,.8,2.6],fill:[.5,.55,.65,.5],ambient:.22},
};
export const POST = {letterbox:.075, vignette:.32, aces:true, dof:{focus:'speaker',aperture:2.8}, motionBlur:'owed-engine'};

// --- Scene player: beats with camera/facial/lipsync/qte/transition ---
export class CutscenePlayer{
  constructor(scene){ this.scene=scene; this.t=0; this.idx=-1;
    this.director=new TekkenCameraDirector(); this.qteResult=null; }
  skip(){ this.t=this.scene.beats.reduce((a,b)=>a+(isFinite(b.dur)?b.dur:0),0); }
  pressQTE(atT){ const b=this.scene.beats[this.idx];
    if(b?.qte && atT>=b.qte.at && atT<=b.qte.at+b.qte.window) this.qteResult='success';
    else if(b?.qte) this.qteResult='fail'; return this.qteResult; }
  update(dt,p1={x:-1.6,y:0,z:0},p2={x:1.6,y:0,z:0}){
    this.t+=Math.max(0,dt||0); let acc=0,idx=this.scene.beats.length-1,beatT=0;
    for(let i=0;i<this.scene.beats.length;i++){ const b=this.scene.beats[i];
      if(this.t<acc+b.dur){idx=i;beatT=this.t-acc;break;} acc+=b.dur;beatT=this.t-acc; }
    const beat=this.scene.beats[idx];
    if(idx!==this.idx){ this.idx=idx;
      if(beat.cam){ const f=beat.focus==='p2'?p2:p1,o=beat.focus==='p2'?p1:p2;
        this.director.trigger(beat.cam,f,o,fightShot(p1,p2)); this.director.dur=beat.dur; }
      this._vis=beat.line?visemeTrack(beat.line.text,beat.dur):null;
    }
    const shot=this.director.update(dt,p1,p2);
    return {phase:beat.id,beatT,t:this.t,shot,card:beat.card||null,sub:beat.sub||null,
      line:beat.line||null,announcer:beat.announcer||null,control:!!beat.control,
      jaw:this._vis?jawAt(this._vis,beatT):0,
      facial:beat.facial||(beat.line?'talk':'idle'),
      body:beat.body||'stance', lighting:LIGHT_RIGS[this.scene.arena]||LIGHT_RIGS.liminal,
      post:POST, qte:beat.qte||null, qteResult:this.qteResult,
      models:this.scene.models}; // actual 3D model ids, never cards/sprites
  }
}

// Rin Fight 1 with actual models + full system beats
export const RIN_FIGHT1_CUTSCENE = {
  id:'rin-fight1-byou', arena:'liminal',
  models:{p1:'rin-approved-combined.glb (locked, kunimitsu_stance+creepy_smile)',
          p2:'zui.glb (actual model; Steve stance clip owed, CMU boxing held)'},
  beats:[
    {id:'prologue-card',dur:3,cam:'intro',focus:'p1',card:'49 DAYS',sub:'A borrowed soul. Then nobody\u2019s.',facial:'creepy_grin',body:'stance'},
    {id:'face-assembly',dur:3,cam:'intro',focus:'p1',card:'EYES \u00b7 NOSE \u00b7 MOUTH',sub:'Choose, and be reborn.',facial:'facs_mouth_open',body:'stance'},
    {id:'arrival',dur:3.2,cam:'prefight',focus:'p2',card:'BYOU',sub:'The sickness he lived.',body:'stance'},
    {id:'line-zui',dur:3.4,cam:'prefight',focus:'p2',line:{who:'ZUI',text:'You look like the hangover of a god.'}},
    {id:'line-rin',dur:3.8,cam:'prefight',focus:'p1',facial:'talk',line:{who:'RIN',text:'You are the sickness I lived. Drink with me or move.'},
     qte:{button:'triangle',at:3.0,window:0.8,success:'rin-grin-close',fail:'rin-grin-wide'}},
    {id:'stance-lock',dur:2.4,cam:'prefight',focus:'p1',card:'RIN vs ZUI',sub:'Liminal chamber',facial:'creepy_grin'},
    {id:'announcer',dur:2.2,cam:null,announcer:'ROUND 1'},
    {id:'fight',dur:Infinity,cam:null,announcer:'FIGHT',control:true},
  ],
};
