import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join,resolve} from 'node:path';
const ROOT=resolve(process.env.HOME,'workspace/wh-rigall-dec23/work');
globalThis.self=globalThis;
await import(join(ROOT,'tools/anim/node_game_env.mjs'));
const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
const {MeshoptDecoder}=await import('three/addons/libs/meshopt_decoder.js');
const [inp,out]=process.argv.slice(2);
mkdirSync(out,{recursive:true});
const buf=readFileSync(inp);
const loader=new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const gltf=await loader.parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),'');
let mesh=null;
gltf.scene.traverse(o=>{if(o.isMesh&&!mesh)mesh=o;});
const g=mesh.geometry;
const dump=(name,attr)=>{if(!attr)return;const a=attr.array;writeFileSync(join(out,name+'.bin'),Buffer.from(a.buffer,a.byteOffset,a.byteLength));return{type:a.constructor.name,count:attr.count,itemSize:attr.itemSize};};
const meta={};
meta.position=dump('position',g.attributes.position);
meta.normal=dump('normal',g.attributes.normal);
meta.joints=dump('joints',g.attributes.skinIndex);
meta.weights=dump('weights',g.attributes.skinWeight);
if(mesh.skeleton){
  const ibm=new Float32Array(mesh.skeleton.boneInverses.length*16);
  mesh.skeleton.boneInverses.forEach((m,i)=>ibm.set(m.elements,i*16));
  writeFileSync(join(out,'ibm.bin'),Buffer.from(ibm.buffer));
  meta.ibm={count:mesh.skeleton.boneInverses.length};
  meta.bones=mesh.skeleton.bones.map(b=>b.name);
}
meta.animations=(gltf.animations||[]).map((clip,ci)=>({
  name:clip.name,duration:clip.duration,
  tracks:clip.tracks.map((t,ti)=>{
    writeFileSync(join(out,`anim${ci}_${ti}_times.bin`),Buffer.from(t.times.buffer,t.times.byteOffset,t.times.byteLength));
    writeFileSync(join(out,`anim${ci}_${ti}_values.bin`),Buffer.from(t.values.buffer,t.values.byteOffset,t.values.byteLength));
    return{name:t.name,times:t.times.length,values:t.values.length};
  })}));
writeFileSync(join(out,'meta.json'),JSON.stringify(meta,null,1));
console.log(inp,JSON.stringify(meta.position),meta.bones?meta.bones.length+' bones':'no skin',meta.animations.length,'anims');
