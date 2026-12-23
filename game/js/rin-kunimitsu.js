// Rin = Kunimitsu full attach — owner 2026-12-23. — Muse Cape
// Kunimitsu 21-bone T7 skeleton -> Rin joints; every held KNM data piece
// registered; bone capsule colliders, self-collision (non-adjacent pairs),
// skin SDF hook (ooze lane), weapon hitboxes, aura/ooze effect hooks.
export const KNM_MAP={Hips:'hips',Spine:'spine',Chest:'chest',Neck:'neck',Head:'head',
LeftShoulder:'shoulder_L',LeftArm:'upperArm_L',LeftForeArm:'forearm_L',LeftHand:'hand_L',
LeftUpLeg:'thigh_L',LeftLeg:'shin_L',LeftFoot:'foot_L',LeftToeBase:'toe_L',
RightShoulder:'shoulder_R',RightArm:'upperArm_R',RightForeArm:'forearm_R',RightHand:'hand_R',
RightUpLeg:'thigh_R',RightLeg:'shin_R',RightFoot:'foot_R',RightToeBase:'toe_R'};
export const KNM_DATA=[
 {piece:'T7 graph',path:'game/assets/anim/t7/knm/graph.json',moves:2309},
 {piece:'T7 graph clips',path:'game/assets/anim/t7/knm/graph-clips/',clips:730},
 {piece:'T7 stance',path:'game/assets/anim/t7/knm/stance.json',clip:'kunimitsu_stance'},
 {piece:'T7 skeleton',path:'game/assets/anim/t7/knm/skeleton.json',bones:21},
 {piece:'throws/chains/contacts',path:'game/assets/anim/t7/knm/throws/',files:33},
 {piece:'T7 moveset overlay',path:'game/assets/movesets/t7-kunimitsu.json',rows:185},
 {piece:'TTT2 moveset',path:'game/assets/ttt2/movesets/knm.json'},
 {piece:'T3 kunimitsu',path:'game/assets/anim/t3/kunimitsu/',files:8},
 {piece:'T8 frame data',path:'docs/t7t8-reference/frame-data-t8-full/kunimitsu.json',moves:167},
 {piece:'graph commands/props/reactions',path:'game/assets/anim/t7/knm/graph.*.json'}];
// capsule segment distance
function segDist(p1,p2,q1,q2){const u=p2.map((v,i)=>v-p1[i]),v=q2.map((x,i)=>x-q1[i]),w=p1.map((x,i)=>x-q1[i]);
 const a=u.reduce((s,x)=>s+x*x,0),b=u.reduce((s,x,i)=>s+x*v[i],0),c=v.reduce((s,x)=>s+x*x,0),
 d=u.reduce((s,x,i)=>s+x*w[i],0),e=v.reduce((s,x,i)=>s+x*w[i],0),D=a*c-b*b;
 let s=D>1e-9?Math.min(1,Math.max(0,(b*e-c*d)/D)):0,t=c>1e-9?(b*s+e)/c:0;
 t=Math.min(1,Math.max(0,t));s=a>1e-9?Math.min(1,Math.max(0,(b*t-d)/a)):0;
 const dp=p1.map((x,i)=>x+u[i]*s-(q1[i]+v[i]*t));return Math.hypot(...dp);}
export class RinCollision{
 constructor(colliders,parents){this.c=colliders;this.parents=parents;
  this.pairs=[];for(let i=0;i<colliders.length;i++)for(let j=i+1;j<colliders.length;j++){
   const a=colliders[i].joint,b=colliders[j].joint;
   if(parents[a]===b||parents[b]===a)continue;this.pairs.push([i,j]);}}
 // world: {joint:[a,b]} capsule endpoints this frame
 selfCollide(world){const hits=[];
  for(const[i,j]of this.pairs){const A=this.c[i],B=this.c[j];
   const wa=world[A.joint],wb=world[B.joint];if(!wa||!wb)continue;
   const pen=A.radius+B.radius-segDist(wa[0],wa[1],wb[0],wb[1]);
   if(pen>0)hits.push({a:A.joint,b:B.joint,pen});}return hits;}
 vsCapsules(world,others){const hits=[]; // opponent/stage capsules {a,b,radius}
  for(const A of this.c){const wa=world[A.joint];if(!wa)continue;
   for(const o of others){const pen=A.radius+o.radius-segDist(wa[0],wa[1],o.a,o.b);
    if(pen>0)hits.push({joint:A.joint,pen});}}return hits;}
 ground(world,y=0){return this.c.filter(A=>world[A.joint]&&
   Math.min(world[A.joint][0][1],world[A.joint][1][1])-A.radius<y).map(A=>A.joint);}
}
export const RIN_EFFECTS={aura:'locked shell after-effect',ooze:'liquid-library blackOoze + skin SDF collision',
 kunai:'weapon_L/R capsules are hitboxes on kunimitsu moves',mouth:'GNM sock/tongue/uvula baked v8+'};
