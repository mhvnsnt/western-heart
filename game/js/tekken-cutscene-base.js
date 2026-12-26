/* Western Heart — Tekken story-cutscene BASE (clean-room).
   Owner: not both facing screen with no camera. Tekken story scenes are
   realtime in-engine: characters face EACH OTHER, shot grammar (establishing
   profile two-shot, over-the-shoulder, close-up, low angle, dolly/orbit),
   body acting + dialogue, QTE, seamless ease into fight framing.
   This is the reusable base; WH story/characters are altered on top.
   Held denominator (audited #2131): T8 frame 43/43, T8 cutscene/pre-fight
   clip bytes 0, T7 stance/idle clips held (Steve boyt_kamae, Kunimitsu).
   No proprietary Tekken data claimed. — Muse Cape */

// Shot grammar: camera keyframes in fight space. p1 at x=-1.1 facing +X,
// p2 at x=+1.1 facing -X (facing each other, profile axis = X).
export const SHOTS = {
  establishing:{pos:[0,1.7,6.2], look:[0,1.05,0], fov:42, move:'dolly-in'},
  otsP1:       {pos:[-2.15,1.62,0.95], look:[1.1,1.35,0], fov:38, move:'push'},   // over Rin shoulder -> Zui
  cuP2:        {pos:[2.35,1.55,1.15], look:[1.1,1.42,0], fov:34, move:'push'},    // Zui close-up 3/4
  otsP2:       {pos:[2.15,1.58,-0.95], look:[-1.1,1.3,0], fov:38, move:'push'},   // over Zui shoulder -> Rin
  cuP1:        {pos:[-2.3,1.5,-1.2], look:[-1.1,1.38,0], fov:34, move:'orbit'},   // Rin close-up 3/4
  lowAngle:    {pos:[0,0.45,3.4], look:[0,1.25,0], fov:46, move:'crane-up'},
  orbit:       {pos:[3.6,1.9,3.6], look:[0,1.05,0], fov:42, move:'orbit-70deg'},
  fight:       {pos:[0,1.55,5.4], look:[0,1.0,0], fov:40, move:'ease-to-fight-framing'},
};
const lerp=(a,b,f)=>a+(b-a)*f, lerp3=(a,b,f)=>a.map((v,i)=>lerp(v,b[i],f));
const smooth=f=>f*f*(3-2*f);
export function shotAt(beat, f){ // interpolated camera for beat at fraction f
  const A=SHOTS[beat.shot], B=SHOTS[beat.shotTo||beat.shot], s=smooth(Math.min(1,Math.max(0,f)));
  return {pos:lerp3(A.pos,B.pos,s), look:lerp3(A.look,B.look,s), fov:lerp(A.fov,B.fov,s)};
}
// Tekken story grammar beats: scene -> dialogue exchange -> QTE -> fight.
export const RIN_ZUI_BASE_SCENE = {
  id:'rin-fight1-byou-base', arena:'liminal',
  models:{p1:'rin-approved-combined.glb locked (kunimitsu_stance+creepy_smile idle)',
          p2:'zui.glb actual Tripo (T7 Steve boyt_kamae stance retarget)'},
  facing:{p1:'+X toward p2', p2:'-X toward p1'}, // never both to screen
  beats:[
    {id:'establishing',dur:2.4,shot:'establishing',shotTo:'otsP1',card:'49 DAYS',sub:'A borrowed soul. Then nobody\u2019s.',body:{p1:'stance-idle',p2:'stance-idle'}},
    {id:'ots-zui',dur:2.6,shot:'otsP1',shotTo:'cuP2',line:{who:'ZUI',text:'You look like the hangover of a god.'},body:{p2:'sway-drink',p1:'head-tilt'}},
    {id:'ots-rin',dur:3.0,shot:'otsP2',shotTo:'cuP1',line:{who:'RIN',text:'You are the sickness I lived. Drink with me or move.'},body:{p1:'mouth-open-close',p2:'stance-idle'},
     qte:{button:'triangle',at:2.2,window:0.8,success:'rin-grin-close',fail:'rin-grin-wide'}},
    {id:'low-angle',dur:2.0,shot:'lowAngle',shotTo:'orbit',card:'RIN vs ZUI',sub:'Liminal chamber',body:{p1:'step-in',p2:'step-in'}},
    {id:'stance-lock',dur:1.6,shot:'orbit',shotTo:'fight',body:{p1:'stance-lock',p2:'stance-lock'}},
    {id:'announcer',dur:1.2,shot:'fight',announcer:'ROUND 1'},
    {id:'fight',dur:1.2,shot:'fight',announcer:'FIGHT',control:true},
  ],
};
export const HELD = {t8Frame:'43/43', t8CutsceneClipBytes:0, t8PrefightClipBytes:0,
  t7StanceClips:'held (Steve boyt_kamae 94f, Kunimitsu stance in Rin GLB)',
  method:'clean-room Tekken story grammar: realtime models, shot list, QTE, seamless fight handoff'};
export function sceneDuration(s=RIN_ZUI_BASE_SCENE){return s.beats.reduce((a,b)=>a+b.dur,0);}
export function beatAt(t,s=RIN_ZUI_BASE_SCENE){
  let acc=0; for(const b of s.beats){ if(t<acc+b.dur) return {beat:b,f:(t-acc)/b.dur}; acc+=b.dur; }
  const b=s.beats[s.beats.length-1]; return {beat:b,f:1};
}
// Zui rig-fix law (2026-12-24): retarget local rotations MUST be solved
// against the POSED parent world rotation, recursively top-down, with root
// translation applied. Solving against the bind parent compounds error down
// spine/chest/neck/arm chains (measured in audit.json) and twists the model.
// Facing (corrected 2026-12-24, owner eye: Rin correct, Zui facing away):
// measured posed Zui torso/head forward ~= +Z (shoulder-axis cross up, head
// local +Z, toe dir). Proof yaw convention yaw(pts,deg)=pts@R.T maps +Z ->
// (sin deg,0,cos deg), so yaw +90 sent him +X AWAY from p1 (sign error in
// the prior law/comment); yaw -90 faces -X toward p1. Rin yaw/placement
// untouched. No per-frame renormalize (scale/ground
// fixed from first pose). Weights audited clean (sum 1.0, 0 zero verts).
export const RETARGET_LAW = {
  solveLocalAgainst:'posed-parent-world', recursiveTopDown:true,
  rootTranslation:true, perFrameRenormalize:false,
  zuiForward:'+Z', zuiYawToFaceP1Deg:-90, // yaw(deg) maps +Z->(sin,0,cos); -90 => -X toward p1
  rinChanged:false,
};
