// Ooze collision v2 tests: CCD anti-tunnel, Bingham stick/creep,
// boundary density, CFL, animated joint transform, secondary, wetness.
// — Muse Cape
import {SkinColliderV2, sweptHit, boundaryDensity, cflSubsteps,
  secondaryPotential, WETTING, WGSL_SDF_COLLIDE_V2} from '../game/js/ooze-collision-v2.js';
import {SkinSDF} from '../game/js/ooze-collision.js';
import assert from 'node:assert';

function sphereSDF() {
  const voxel = 0.01, dims = [81,81,81], origin = [-0.4,-0.4,-0.4], band = 0.06;
  const n = dims[0]*dims[1]*dims[2];
  const dist = new Int8Array(n), joint = new Uint8Array(n);
  let i = 0;
  for (let ix=0;ix<dims[0];ix++) for (let iy=0;iy<dims[1];iy++)
    for (let iz=0;iz<dims[2];iz++,i++) {
      const x=origin[0]+ix*voxel,y=origin[1]+iy*voxel,z=origin[2]+iz*voxel;
      const d=Math.hypot(x,y,z)-0.3;
      dist[i]=Math.max(-127,Math.min(127,Math.round(d/band*127)));
      joint[i]=y>0?4:0;
    }
  const buf=new ArrayBuffer(n*2);
  new Int8Array(buf,0,n).set(dist); new Uint8Array(buf,n,n).set(joint);
  return new SkinSDF({origin,voxel,dims,band,joints:[]},buf);
}
const sdf = sphereSDF();

// CCD: fast particle segment through sphere hits, slow miss does not.
assert(sweptHit(sdf,[0.5,0,0],[-0.5,0,0]) >= 0, 'CCD through skin');
assert.equal(sweptHit(sdf,[0.5,0.5,0],[-0.5,0.5,0]), -1, 'CCD miss');
{
  // v1 would tunnel: endpoints both outside, middle inside.
  const c = new SkinColliderV2(sdf);
  const p=new Float32Array([-0.5,0,0]), v=new Float32Array([-30,0,0]);
  const r=c.collide(p,0,v,0,[0.5,0,0],{dt:1/60});
  assert(c.ccdHits===1 && Math.hypot(...p)>=0.29, 'CCD clamp, no tunnel');
  assert(r.hit===1);
}
// Bingham: ooze sticks on shallow slope, blood flows.
{
  const c=new SkinColliderV2(sdf);
  // near top of sphere: tangential gravity small -> below yield -> stick
  const p=new Float32Array([0.03,0.300,0]), v=new Float32Array([0,0,0]);
  const r=c.collide(p,0,v,0,null,{preset:'blackOoze',dt:1/240});
  assert(r.stuck===true && Math.hypot(...v)<0.01,'ooze yield stick');
  const p2=new Float32Array([0.28,0.12,0]), v2=new Float32Array([0,0,0]);
  for(let s=0;s<240;s++){v2[1]-=9.81/240;p2[0]+=v2[0]/240;p2[1]+=v2[1]/240;
    c.collide(p2,0,v2,0,null,{preset:'blood',dt:1/240});
    assert(Math.hypot(p2[0],p2[1])>0.29,'blood never inside');}
  assert(p2[0]>0.28||p2[1]<0.12,'blood flows down');
}
// Boundary density + CFL + secondary.
assert(boundaryDensity(0)>600 && boundaryDensity(0.2)===0,'boundary rho');
assert(cflSubsteps(1/60,0.1)===1 && cflSubsteps(1/60,5)>=4,'CFL substeps');
assert.equal(secondaryPotential({crest:0.9}).kind,'foam');
assert.equal(secondaryPotential({}).spawn,0);
// Animated joint: inverse transform maps world->bind, skin velocity.
{
  const inv=new Float32Array(16); inv[0]=inv[5]=inv[10]=inv[15]=1; inv[12]=-1;
  const c=new SkinColliderV2(sdf,{jointWorld:()=>({inv,vel:[0,1,0],
    angVel:[0,0,1],origin:[1,0,0]})});
  const {q}=c.toBind([1.3,0,0]);
  assert(Math.abs(q[0]-0.3)<1e-6,'joint inverse transform');
  const sv=c.skinVelocity(4,[1,0.3,0]);
  assert(Math.abs(sv[0]+0.3)<1e-6 && sv[1]===1,'angular skin velocity');
}
// Wetness + impulse accumulate; WGSL present; wetting physical.
{
  const c=new SkinColliderV2(sdf);
  const p=new Float32Array([0.29,0.05,0]), v=new Float32Array([-2,0,0]);
  c.collide(p,0,v,0,[0.35,0.05,0],{dt:1/240});
  assert(c.wet.size>0,'wetness feed');
  assert(Math.hypot(...c.takeImpulse())>=0,'impulse');
  assert(WETTING.blackOoze.tauY>WETTING.blood.tauY,'ooze yield >> blood');
  assert(WGSL_SDF_COLLIDE_V2.includes('collideSkinV2'),'WGSL v2');
}
console.log('ooze-collision-v2 PASS');
// Akinci boundary particles from SDF surface + Psi + contribution.
import {BoundaryParticles} from '../game/js/ooze-collision-v2.js';
{
  const bp=new BoundaryParticles(sdf,{stride:3});
  assert(bp.n>200,'boundary particles sampled '+bp.n);
  assert(bp.psi.some(x=>x>0),'Psi pseudo-mass');
  const c=bp.contribution(0.31,0,0);
  assert(c.rho>0,'boundary density at skin '+c.rho);
  assert(bp.contribution(0.9,0,0).rho===0,'no boundary far away');
  console.log('boundary particles',bp.n,'rho@skin',c.rho.toFixed(1));
}
console.log('ooze-collision-v2 boundary PASS');
