import { join } from 'node:path';
const ROOT=new URL('../../..', import.meta.url).pathname.replace(/\/$/,'');
const CR = await import(join(ROOT,'tools/anim/clay_render.mjs'));
const LG = await import(join(ROOT,'tools/anim/leg_gate.mjs'));
const THREE = await import('three');
const T = await import(join(ROOT,'game/js/t3anims.js'));
const id = process.argv[2]||'star', clip=process.argv[3]||'stance';
const fx = await CR.buildFighter(id);
const skel = T.getT3Skeleton(fx.bank);
const raw = fx.t3[clip].userData.raw;
const par={}; for (const j of skel.joints) par[j.name]=j.parent;
const n = Math.max(...Object.values(raw.rot).map(a=>a? a.length:0));
const q = (name,f) => { const a=raw.rot[name]; if(!a||!a.length) return new THREE.Quaternion(); const v=a[Math.min(f,a.length-1)]; return new THREE.Quaternion(v[0],v[1],v[2],v[3]); };
const G = (name,f) => { let g=new THREE.Quaternion(); let c=name; const chain=[]; while(c){chain.unshift(c); c=par[c];} for(const k of chain) g.multiply(q(k,f)); return g; };
const X=new THREE.Vector3(1,0,0);
const deg=(a,b)=>Math.acos(Math.max(-1,Math.min(1,a.dot(b))))*180/Math.PI;
// target
const L = LG.findLegs(fx.inst.model); const ref = LG.captureBind(fx.inst.model, L.legs);
const c = fx.clips[clip]; fx.inst.mixer.stopAllAction(); const a=fx.inst.mixer.clipAction(c); a.reset(); a.play();
const fps = raw.fps||30;
console.log('frames',n,'fps',fps,'dur',c.duration);
for (let f=0; f<n; f+=Math.max(1,Math.floor(n/8))) {
  const s = {};
  for (const sd of ['Left','Right']) s[sd]=deg(G(sd+'Leg',f).clone && X.clone().applyQuaternion(G(sd+'Leg',f)), X.clone().applyQuaternion(G(sd+'Foot',f)));
  const sk = {}; for (const sd of ['Left','Right']) sk[sd]=deg(X.clone().applyQuaternion(G(sd+'UpLeg',f)), X.clone().applyQuaternion(G(sd+'Leg',f)));
  a.time = f/fps; fx.inst.mixer.update(0); fx.root.updateMatrixWorld(true);
  const m = LG.measure(fx.inst.model, L.legs, ref);
  console.log(`f${f}: SRC ankle L ${s.Left.toFixed(0)} R ${s.Right.toFixed(0)} knee-axis L ${sk.Left.toFixed(0)} R ${sk.Right.toFixed(0)} | TGT ankle L ${m.L.ankle.toFixed(0)} R ${m.R.ankle.toFixed(0)} shin L ${m.L.shinTwist.toFixed(0)} R ${m.R.shinTwist.toFixed(0)}`);
}
// source REST (G identity) for target
