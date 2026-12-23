// Rin baked-mouth gate: aperture/GNM sock/cavity/tongue/uvula are baked
// permanently into the canonical GLB. This fails if they are ever lost,
// replaced by the raw statue, or the parts are corrupted. — Muse Cape
import {readFileSync} from 'node:fs'; import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url'; import {dirname,join} from 'node:path';
const root=join(dirname(fileURLToPath(import.meta.url)),'..','..');
const dir=join(root,'roster/rin/source');
const man=JSON.parse(readFileSync(join(dir,'rin-baked-manifest.json'),'utf8'));
const chunks=man.parts.map(p=>{const b=readFileSync(join(dir,p.file));
  if(b.length!==p.bytes) throw new Error(`part size ${p.file}`);
  if(createHash('sha256').update(b).digest('hex')!==p.sha256) throw new Error(`part hash ${p.file}`);
  return b;});
const glb=Buffer.concat(chunks);
if(glb.length!==man.glbBytes) throw new Error('glb size');
if(createHash('sha256').update(glb).digest('hex')!==man.glbSha256) throw new Error('glb sha256 — model changed without manifest update');
if(glb.toString('ascii',0,4)!=='glTF') throw new Error('not GLB');
const g=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
const need=(arr,label)=>{for(const n of arr) if(!g[label].some(x=>x.name===n)) throw new Error(`missing ${label} ${n}`);};
need(['body_tripo_original_topology_existing_teeth_gums','gnm_mouth_sock_black_full_rear',
 'oral_cavity_lining_black_sealed','gnm_tongue_black_gray_shiny','uvula_black'],'meshes');
need(['jaw','tongue','tongueTip','mouthCorner_L','mouthCorner_R'],'nodes');
need(['mouth_open','talk','creepy_tongue','creepy_smile','tongue_wag'],'animations');
if(!(g.extras?.apertureFacesCut>0)) throw new Error('aperture not baked');
console.log('rin-baked-mouth-gate PASS',man.glbSha256.slice(0,12));
