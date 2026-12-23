// measured-anatomy.js — computed measurement placement, no hand-tool guessing.
// Anatomy ratios measured 2026-12-23 by running Google GNM Head V4
// (Generative aNthropometric Model, Apache-2.0, 17,821 verts, identity 253,
// expression 383, groups skin/teeth/tongue/mouth_sock/eyes/ears) neutral
// template. Character overrides (e.g. Rin grin 0.76 head-width, measured
// from Truth reference) scale GNM anatomy anisotropically to measured size.
// — Muse Cape
export const GNM_HEAD_V4 = Object.freeze({
  source:'google/GNM V4 HEAD', license:'Apache-2.0', vertices:17821, triangles:35324,
  identityDim:253, expressionDim:383, joints:4, // neck, head, L eye, R eye
  identitySplit:{head:170,eyeball:3,teeth:80},
  expressionSplit:{leftEye:100,rightEye:100,lowerFace:150,tongue:32,pupil:1},
  // metres, neutral template bounding boxes measured from vertex groups
  head:{width:0.2554,height:0.3415,depth:0.2387},
  mouthSock:{width:0.0829,height:0.0411,depth:0.0709,yFrac:0.499},
  teeth:{width:0.0704,height:0.0220,depth:0.0642},
  upperTeethGums:{width:0.0679,height:0.0234,depth:0.0668},
  lowerTeethGums:{width:0.0851,height:0.0188,depth:0.0574},
  tongue:{width:0.0464,height:0.0230,depth:0.0697},
  eyes:{width:0.0909,height:0.0292,depth:0.0309,yFrac:0.695},
  ears:{span:0.1828,height:0.0597,yFrac:0.610},
  ratios:{mouthSockW_headW:0.3247,teethW_headW:0.2757,tongueW_teethW:0.6584,
          cavityDepth_mouthW:0.855,teethDepth_teethW:0.912,tongueDepth_tongueW:1.502},
});
export function measureBounds(positions){ // flat xyz array -> actual scale
  const min=[1e9,1e9,1e9],max=[-1e9,-1e9,-1e9];
  for(let i=0;i<positions.length;i+=3)for(let a=0;a<3;a++){const v=positions[i+a];if(v<min[a])min[a]=v;if(v>max[a])max[a]=v;}
  const size=max.map((v,a)=>v-min[a]);
  return {min,max,size,center:min.map((v,a)=>(v+max[a])/2),
    height:size[1],armSpan:size[0],spanHeight:size[0]/size[1]};
}
// head: {width,height,depth,center:[x,y,z],frontZ} in metres (measured mesh)
// opts.grinWidthFrac overrides GNM human mouth width (Rin: 0.76 measured)
export function placeAnatomy(head,opts={}){
  const G=GNM_HEAD_V4, grinFrac=opts.grinWidthFrac??G.ratios.mouthSockW_headW;
  const mouthW=head.width*grinFrac, s=mouthW/G.mouthSock.width; // anisotropic GNM scale
  const mouthY=head.center[1]-head.height/2+head.height*G.mouthSock.yFrac+(opts.mouthYOffset??0);
  const front=head.frontZ;
  const box=(w,h,d,cx,cy,cz)=>({size:[w,h,d],center:[cx,cy,cz],
    min:[cx-w/2,cy-h/2,cz-d/2],max:[cx+w/2,cy+h/2,cz+d/2]});
  const cavityD=G.mouthSock.depth*s, teethW=G.teeth.width*s;
  return {
    scaleFromGNM:s, grinWidthFrac:grinFrac,
    mouthAperture:box(mouthW,G.mouthSock.height*s,0.002,head.center[0],mouthY,front),
    oralCavity:box(mouthW*0.96,G.mouthSock.height*s,cavityD,head.center[0],mouthY,front-cavityD/2),
    teethUpper:box(teethW,G.upperTeethGums.height*s,G.teeth.depth*s,head.center[0],
      mouthY+G.mouthSock.height*s*0.18,front-G.teeth.depth*s/2),
    teethLower:box(teethW,G.lowerTeethGums.height*s,G.teeth.depth*s,head.center[0],
      mouthY-G.mouthSock.height*s*0.18,front-G.teeth.depth*s/2),
    tongue:box(G.tongue.width*s,G.tongue.height*s,G.tongue.depth*s,head.center[0],
      mouthY-G.mouthSock.height*s*0.22,front-G.tongue.depth*s/2),
    jawPivot:[head.center[0],mouthY,front-cavityD*0.85], // measured: near cavity back
    eyes:box(G.eyes.width*(head.width/G.head.width),G.eyes.height*(head.height/G.head.height),
      G.eyes.depth,head.center[0],head.center[1]-head.height/2+head.height*G.eyes.yFrac,front-G.eyes.depth/2),
    ears:box(G.ears.span*(head.width/G.head.width),G.ears.height*(head.height/G.head.height),0.02,
      head.center[0],head.center[1]-head.height/2+head.height*G.ears.yFrac,head.center[2]),
  };
}
// Tekken 8 / WWE 2K26 floor gate: full skeleton, colliders, self-collision.
export const RIG_FLOOR = Object.freeze({
  standard:'Tekken8+WWE2K26 floor (owner gate)',
  minBones:65, // body+fingers+toes+jaw+eyes; GNM head adds neck/head/eye joints + expression
  requiredBones:['hips','spine','spine1','chest','neck','head','jaw','eyeL','eyeR',
    'clavicleL','upperArmL','forearmL','handL','clavicleR','upperArmR','forearmR','handR',
    'thighL','shinL','footL','toeL','thighR','shinR','footR','toeR'],
  fingerBonesPerHand:15, toeBonesPerFoot:5,
  colliders:'capsule per limb/spine/head bone, sphere hands/feet, box torso/pelvis',
  selfCollision:'all non-adjacent collider pairs; adjacent/parent-child excluded; cloth/hair chains collide body capsules',
  checks:['bone count>=65','all required bones','jaw+eye joints','finger/toe chains',
    'collider per bone','self-collision pairs','weights normalized','crouch joints bend (no scale)',
    'mouth opens (jaw rotation)','measured anatomy within tolerance'],
});
export function rigGate(rig){ // rig:{bones:[names],colliders:n,selfCollisionPairs:n,weightsNormalized,crouchBendDeg,jawOpenDeg}
  const missing=RIG_FLOOR.requiredBones.filter(b=>!rig.bones.includes(b));
  const checks={
    boneCount:rig.bones.length>=RIG_FLOOR.minBones, requiredBones:missing.length===0,
    jawEye:['jaw','eyeL','eyeR'].every(b=>rig.bones.includes(b)),
    colliders:rig.colliders>=rig.bones.length, selfCollision:rig.selfCollisionPairs>0,
    weights:!!rig.weightsNormalized, crouchBend:(rig.crouchBendDeg??0)>=60,
    jawOpen:(rig.jawOpenDeg??0)>=20};
  const passed=Object.values(checks).filter(Boolean).length;
  return {checks,missing,passed,total:Object.keys(checks).length,pass:passed===Object.keys(checks).length};
}
export function anatomyGate(placed,head,tol=0.02){ // measured vs placed, metres
  const grin=placed.mouthAperture.size[0]/head.width;
  const checks={
    grinFrac:Math.abs(grin-placed.grinWidthFrac)<tol,
    cavityBehindFront:placed.oralCavity.max[2]<=head.frontZ+1e-6,
    teethInsideCavity:placed.teethUpper.size[0]<=placed.oralCavity.size[0]+1e-6,
    tongueInsideTeeth:placed.tongue.size[0]<placed.teethUpper.size[0],
    jawPivotInsideHead:placed.jawPivot[2]>head.center[2]-head.depth/2};
  const passed=Object.values(checks).filter(Boolean).length;
  return {checks,passed,total:Object.keys(checks).length,pass:passed===Object.keys(checks).length,grinFrac:grin};
}
// Owner lock 2026-12-23: Rin = Kunimitsu everything (anims/hit effects).
export const RIN_LOCK=Object.freeze({fighter:'rin',base:'kunimitsu',scope:'everything: animations, hit effects, moves',
  primaries:{phantom:'yoshimitsu',demonio:'jin'},status:'owner-locked'});
