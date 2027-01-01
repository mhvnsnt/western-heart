import { join } from 'node:path';
const ROOT=new URL('../../..', import.meta.url).pathname.replace(/\/$/,'');
const CR = await import(join(ROOT,'tools/anim/clay_render.mjs'));
const LG = await import(join(ROOT,'tools/anim/leg_gate.mjs'));
const THREE = await import('three');
const T = await import(join(ROOT,'game/js/t3anims.js'));
const id = process.argv[2]||'star';
const fx = await CR.buildFighter(id);
const skel = T.getT3Skeleton(fx.bank);
const par={}; for (const j of skel.joints) par[j.name]=j.parent;
function Gf(raw, name, f){ let g=new THREE.Quaternion(); let c=name; const chain=[]; while(c){chain.unshift(c); c=par[c];}
  for(const k of chain){ const a=raw.rot[k]; if(!a||!a.length) continue; const v=a[Math.min(f,a.length-1)]; g.multiply(new THREE.Quaternion(v[0],v[1],v[2],v[3])); } return g; }
function pca(samples){ // samples: [axis Vector3, w]
  const M=[[0,0,0],[0,0,0],[0,0,0]]; for(const [a,w] of samples){ const v=[a.x,a.y,a.z]; for(let i=0;i<3;i++)for(let j=0;j<3;j++)M[i][j]+=w*v[i]*v[j]; }
  let v=[1,0,0]; for(let it=0;it<100;it++){ const nv=[0,1,2].map(i=>M[i][0]*v[0]+M[i][1]*v[1]+M[i][2]*v[2]); const l=Math.hypot(...nv); v=nv.map(x=>x/l);} 
  const h=new THREE.Vector3(...v); let tw=0,tc=0; for(const [a,w] of samples){tw+=w; tc+=w*Math.abs(a.dot(h));} return {h, fit: tc/tw, n: samples.length};
}
for (const [child,parent] of [['LeftLeg','LeftUpLeg'],['RightLeg','RightUpLeg'],['LeftFoot','LeftLeg'],['RightFoot','RightLeg']]) {
  const S=[];
  for (const [nm,clip] of Object.entries(fx.t3)) { const raw=clip.userData&&clip.userData.raw; if(!raw||nm.startsWith('row:')) continue;
    const n=Math.max(...Object.values(raw.rot).map(a=>a?a.length:0));
    for(let f=0;f<n;f+=2){ const R=Gf(raw,parent,f).invert().multiply(Gf(raw,child,f)); if(R.w<0){R.x=-R.x;R.y=-R.y;R.z=-R.z;R.w=-R.w;} const th=2*Math.acos(Math.min(1,R.w)); if(th<0.17) continue; const s=Math.sin(th/2); S.push([new THREE.Vector3(R.x/s,R.y/s,R.z/s), th]); } }
  const r=pca(S); console.log(fx.bank, child, 'hinge(local of', parent+')', r.h.toArray().map(x=>x.toFixed(2)).join(','), 'fit', r.fit.toFixed(2), 'n', r.n);
}
