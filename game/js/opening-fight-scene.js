/* Western Heart — OPENING FIGHT SCENE (universal pre-fight basis).
   Owner (2026-12-24): the Rin/Zui scene is an OPENING FIGHT SCENE — the
   Tekken/Tekken 8-style pre-fight interaction that runs right before a fight
   for EVERY fighter — NOT a story movie cutscene. Story movie cutscenes are
   realtime-rendered scenes separate from this system.
   Render law (owner): actual rigged 3D models, clean solid mesh + PBR like
   the source rigs. No point-splat/molecule proof, no select-card image,
   no static T-pose, never both facing screen.
   Denominator: 83 fighters (84 roster ids minus Madelyn test rig).
   Bespoke intro action/line: 2/83 (Rin, Zui — done template).
   Universal stance-idle opening wired: 83/83; bespoke owed 81.
   Held: T8 frame 43/43; T8 cutscene/pre-fight clip bytes 0 — clean-room
   Tekken shot grammar + held T7 stance clips, nothing proprietary claimed.
   — Muse Cape */
export const OPENING_FIGHT_SCENE = {
  kind:'opening-fight-scene', distinctFrom:'story-movie-cutscene',
  render:{realtime:true, actualRiggedModels:true, cleanMeshPBR:true,
    pointSplat:false, cardImage:false, staticTPose:false, facing:'each-other'},
  // Tekken shot grammar in fight space: p1 x=-1.1 facing +X, p2 x=+1.1 facing -X.
  shots:{
    establishing:{pos:[0,1.7,6.2],look:[0,1.05,0],fov:42,move:'dolly-in'},
    otsP1:{pos:[-2.15,1.62,0.95],look:[1.1,1.35,0],fov:38,move:'push'},
    cuP2:{pos:[2.35,1.55,1.15],look:[1.1,1.42,0],fov:34,move:'push'},
    otsP2:{pos:[2.15,1.58,-0.95],look:[-1.1,1.3,0],fov:38,move:'push'},
    cuP1:{pos:[-2.3,1.5,-1.2],look:[-1.1,1.38,0],fov:34,move:'orbit'},
    lowAngle:{pos:[0,0.45,3.4],look:[0,1.25,0],fov:46,move:'crane-up'},
    orbit:{pos:[3.6,1.9,3.6],look:[0,1.05,0],fov:42,move:'orbit-70deg'},
    fight:{pos:[0,1.55,5.4],look:[0,1.0,0],fov:40,move:'ease-to-fight-framing'},
  },
  // Fight-flow placement: after versus/loading, before ROUND 1 control.
  flow:{after:'versus-setup',before:'round-1-control',skippable:true,
    skipTo:'round-1',announcer:['ROUND 1','FIGHT'],controlHandoff:true},
  modes:['arcade','versus','wrestling','story','training','survival',
    'timeattack','treasure','team','qombat','surge','trader'],
};
// TIMING/CAMERA LOCK (owner 2026-12-24): beat durations + shot endpoints +
// smoothstep interpolation below are the approved Opening Fight Scene timing
// (14.0s of beats; 166-frame/12fps proof = 13.833s after per-beat frame
// truncation). No silent timing/camera change in game or proof — change
// only on an explicit owner instruction, and update this lock + test then.
export const TIMING_CAMERA_LOCK = {
  locked:true, ownerInstructionRequired:true, beatsTotalSeconds:14.0,
  proofFrames:166, proofFps:12, proofSeconds:166/12,
  beats:[[2.4,'establishing','otsP1'],[2.6,'otsP1','cuP2'],[3.0,'otsP2','cuP1'],
    [2.0,'lowAngle','orbit'],[1.6,'orbit','fight'],[1.2,'fight','fight'],[1.2,'fight','fight']],
  interpolation:'smoothstep', stepIn:{from:10.0,to:11.6,metres:0.25},
};
export const OPENING_REGISTRY = {
  'aotsuki': {action:'stance-idle',line:null,bespoke:false},
  'awapop': {action:'stance-idle',line:null,bespoke:false},
  'baek-master-white': {action:'stance-idle',line:null,bespoke:false},
  'bannon': {action:'stance-idle',line:null,bespoke:false},
  'bf-aaron-ruben': {action:'stance-idle',line:null,bespoke:false},
  'bf-brutus': {action:'stance-idle',line:null,bespoke:false},
  'bf-cipher': {action:'stance-idle',line:null,bespoke:false},
  'bf-cody': {action:'stance-idle',line:null,bespoke:false},
  'bf-echo': {action:'stance-idle',line:null,bespoke:false},
  'bf-edwin-kennedy': {action:'stance-idle',line:null,bespoke:false},
  'bf-el-toro-de-oro': {action:'stance-idle',line:null,bespoke:false},
  'bf-finxsse': {action:'stance-idle',line:null,bespoke:false},
  'bf-hall-nighter': {action:'stance-idle',line:null,bespoke:false},
  'bf-hollow': {action:'stance-idle',line:null,bespoke:false},
  'bf-jager': {action:'stance-idle',line:null,bespoke:false},
  'bf-kobra': {action:'stance-idle',line:null,bespoke:false},
  'bf-maime': {action:'stance-idle',line:null,bespoke:false},
  'bf-master-sensei': {action:'stance-idle',line:null,bespoke:false},
  'bf-onyx': {action:'stance-idle',line:null,bespoke:false},
  'bf-pablo': {action:'stance-idle',line:null,bespoke:false},
  'bf-stan-combs': {action:'stance-idle',line:null,bespoke:false},
  'bf-static': {action:'stance-idle',line:null,bespoke:false},
  'bf-stick-up': {action:'stance-idle',line:null,bespoke:false},
  'bf-tarzanian-devil': {action:'stance-idle',line:null,bespoke:false},
  'bf-titan': {action:'stance-idle',line:null,bespoke:false},
  'bf-triple-xxx': {action:'stance-idle',line:null,bespoke:false},
  'bf-tyneshia': {action:'stance-idle',line:null,bespoke:false},
  'bf-viper': {action:'stance-idle',line:null,bespoke:false},
  'bf-wreck-patterson': {action:'stance-idle',line:null,bespoke:false},
  'bruno': {action:'stance-idle',line:null,bespoke:false},
  'buffalo-bill': {action:'stance-idle',line:null,bespoke:false},
  'burger': {action:'stance-idle',line:null,bespoke:false},
  'byou': {action:'stance-idle',line:null,bespoke:false},
  'cainelias': {action:'stance-idle',line:null,bespoke:false},
  'charger': {action:'stance-idle',line:null,bespoke:false},
  'chatur': {action:'stance-idle',line:null,bespoke:false},
  'chordz': {action:'stance-idle',line:null,bespoke:false},
  'cyborgx': {action:'stance-idle',line:null,bespoke:false},
  'deathfang': {action:'stance-idle',line:null,bespoke:false},
  'demonio': {action:'stance-idle',line:null,bespoke:false},
  'diablo': {action:'stance-idle',line:null,bespoke:false},
  'dio': {action:'stance-idle',line:null,bespoke:false},
  'docfrank': {action:'stance-idle',line:null,bespoke:false},
  'dorowani': {action:'stance-idle',line:null,bespoke:false},
  'dxmmii-patchwork': {action:'stance-idle',line:null,bespoke:false},
  'gashadokuro': {action:'stance-idle',line:null,bespoke:false},
  'gyou': {action:'stance-idle',line:null,bespoke:false},
  'kai': {action:'stance-idle',line:null,bespoke:false},
  'kingtyrant': {action:'stance-idle',line:null,bespoke:false},
  'kinpo': {action:'stance-idle',line:null,bespoke:false},
  'koreshi': {action:'stance-idle',line:null,bespoke:false},
  'kronos': {action:'stance-idle',line:null,bespoke:false},
  'mariposa-monarch': {action:'stance-idle',line:null,bespoke:false},
  'megami': {action:'stance-idle',line:null,bespoke:false},
  'menajerii': {action:'stance-idle',line:null,bespoke:false},
  'michiko': {action:'stance-idle',line:null,bespoke:false},
  'negativo': {action:'stance-idle',line:null,bespoke:false},
  'nightwolf': {action:'stance-idle',line:null,bespoke:false},
  'pantera': {action:'stance-idle',line:null,bespoke:false},
  'phantom': {action:'stance-idle',line:null,bespoke:false},
  'pond': {action:'stance-idle',line:null,bespoke:false},
  'purplerain': {action:'stance-idle',line:null,bespoke:false},
  'rave': {action:'stance-idle',line:null,bespoke:false},
  'retsu': {action:'stance-idle',line:null,bespoke:false},
  'rin': {action:'kunimitsu-stance-idle mouth-open-close head-tilt',line:null,bespoke:true,
    // Owner 2026-12-24: Opening Fight Scene carries locked aura + most
    // recent approved black ooze, runtime attachable, NEVER baked into model.
    effects:{aura:{locked:true,source:'PR #2100 attachRinAura exact, never hand-tool/from scratch unless owner tells',
        renderAuraSha256:'f53ac457ef18f6835c83b861943fdd281bbbc8a49ab3cfe7530ac75ea99c8761',
        auraShellSha256:'13d1634fb91cf4ca035f4b25d84fd21ceb86d695de0df1d7786d868af27375cb',
        savedVideoSha256:'9d3633d5b839f88ad4a2ce24225ed173b796cb05e3a64ca289e1ade6fe66003b',
        bannedSubstitute:'solid inverted-hull shell + invented particle dots',
        shell:'normal-expanded fresnel rim + flame-noise alpha silhouette',
        expand:0.012,core:[0.015,0,0.03],rim:[0.30,0.05,0.55],particles:900,bakedIntoModel:false},
      // Owner label 2026-12-25 exact name: RIN Mouth Slime. Latest approved
      // ooze saved PR #2113; hash-locked, analytic-tube substitute banned.
      ooze:{locked:true,label:'RIN Mouth Slime',
        source:'PR #2113 stream placement perfect + top-teeth collision (PR #2109/#2103 throat/biological pacing)',
        sim:'SPH throat emitter + mouth/body SDF collision + anisotropic surface-net mesh',
        simSourceSha256:'2bcfe28562045e134e237edd712233b8b079ef2b9b510a738669e6674fdcc6a2',
        simModuleSha256:'ca3cd96316d0aa595442694422163c13422a3a407f6727e3e6658d7e679b33da',
        savedVideoSha256:'8bae82b15a64b51e7f413f6176b290e6f1b4cc7a9a97fde91e17d19126cf2344',
        savedCloseupSha256:'fb1d627fc810babf738f5e74713639ada1f4c19041ed881b961cdf486d0cb9ae',
        bannedSubstitute:'hand-tooled analytic tube+pool+drips labelled as PR2113',
        origin:'throat behind tongue below uvula',exit:'over lower teeth/lips then gravity stream',
        // Owner 2026-12-25 origin correction vs earlier example video
        // (PR #2113 close-up/full): Opening proof heuristic anchor was
        // +67mm front / +61mm up / -47mm lateral from the spill gate.
        // Placement = exact PR #2113 transform only, never heuristic.
        placement:{transform:'sdf_to_glb + head-skin translation (mh-m) + placed transform',
          sdfToGlbScale:0.5062846522,axisMap:'x_glb<-z_sdf, y<-y, z_glb<--x_sdf',
          throatEmitterSdf:[0,0.632,-0.055],spillGateSdf:[0,0.59,0.124],
          mouthSdf:[0,0.620,0.060],
          measuredMouthSdf:{bagZ:[-0.104,0.128],bagY:[0.572,0.704],
            tongueZ:[0.028,0.097],tongueY:[0.566,0.601],
            uvulaZ:[0.032,0.048],uvulaY:[0.628,0.648]},
          bannedAnchor:'head x-percentile / fixed mouth-y / lateral-zero heuristic anchor'},
        pacing:'biological seep/pulse/overflow intervals, not faucet',viscosityPaS:8.0,
        topTeethCollision:true,bakedIntoModel:false}}},
  'ryuji-rock': {action:'stance-idle',line:null,bespoke:false},
  'ryusan': {action:'stance-idle',line:null,bespoke:false},
  'sakura': {action:'stance-idle',line:null,bespoke:false},
  'samura1': {action:'stance-idle',line:null,bespoke:false},
  'scimitar': {action:'stance-idle',line:null,bespoke:false},
  'silvertongue': {action:'stance-idle',line:null,bespoke:false},
  'skull': {action:'stance-idle',line:null,bespoke:false},
  'slice': {action:'stance-idle',line:null,bespoke:false},
  'star': {action:'stance-idle',line:null,bespoke:false},
  'thor': {action:'stance-idle',line:null,bespoke:false},
  'tobi': {action:'stance-idle',line:null,bespoke:false},
  'torch': {action:'stance-idle',line:null,bespoke:false},
  'tou': {action:'stance-idle',line:null,bespoke:false},
  'vainabel': {action:'stance-idle',line:null,bespoke:false},
  'waterfall': {action:'stance-idle',line:null,bespoke:false},
  'yukihyo': {action:'stance-idle',line:null,bespoke:false},
  'zen': {action:'stance-idle',line:null,bespoke:false},
  'zui': {action:'steve-guard-sway-drink',line:'You look like the hangover of a god.',bespoke:true}
};
export function openingFor(p1,p2,opts={}){
  const a=OPENING_REGISTRY[p1], b=OPENING_REGISTRY[p2];
  if(!a||!b) throw new Error('opening-fight-scene: unknown fighter '+(a?p2:p1));
  return {kind:'opening-fight-scene',p1,p2,arena:opts.arena||null,
    effects:{p1:a.effects||null,p2:b.effects||null},
    beats:[
      {id:'establishing',dur:2.4,shot:'establishing',shotTo:'otsP1',body:{p1:a.action,p2:b.action}},
      {id:'p2-intro',dur:2.6,shot:'otsP1',shotTo:'cuP2',line:b.line?{who:p2,text:b.line}:null,body:{p2:b.action,p1:'stance-idle'}},
      {id:'p1-intro',dur:3.0,shot:'otsP2',shotTo:'cuP1',line:a.line?{who:p1,text:a.line}:null,body:{p1:a.action,p2:'stance-idle'}},
      {id:'face-off',dur:2.0,shot:'lowAngle',shotTo:'orbit',card:(opts.p1Name||p1)+' vs '+(opts.p2Name||p2),body:{p1:'step-in',p2:'step-in'}},
      {id:'stance-lock',dur:1.6,shot:'orbit',shotTo:'fight',body:{p1:'stance-lock',p2:'stance-lock'}},
      {id:'announcer',dur:1.2,shot:'fight',announcer:'ROUND 1'},
      {id:'fight',dur:1.2,shot:'fight',announcer:'FIGHT',control:true},
    ]};
}
export const RIN_ZUI_OPENING = openingFor('rin','zui',{arena:'void-grid',p1Name:'RIN',p2Name:'ZUI'});
// Rin line is bespoke in the template scene (kept verbatim from #2133/#2138).
RIN_ZUI_OPENING.beats[2].line={who:'rin',text:'You are the sickness I lived. Drink with me or move.'};
export function openingDuration(s){return s.beats.reduce((a,b)=>a+b.dur,0);}
export function coverage(){
  const ids=Object.keys(OPENING_REGISTRY);
  return {fighters:ids.length,universalWired:ids.length,
    bespoke:ids.filter(i=>OPENING_REGISTRY[i].bespoke).length,
    bespokeOwed:ids.filter(i=>!OPENING_REGISTRY[i].bespoke).length};
}
