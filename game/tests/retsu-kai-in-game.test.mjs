import { readFileSync, existsSync } from 'node:fs';
const a=readFileSync(new URL('../js/assets.js',import.meta.url),'utf8');
const r=readFileSync(new URL('../js/roster-full.js',import.meta.url),'utf8');
for(const s of ["'retsu-body': '../roster/retsu/source/retsu-tripo-rigged.glb.part00'","'kai-body': '../roster/kai/source/kai-tripo-rigged.glb.part00'","PART_COUNTS"]) if(!a.includes(s)) throw new Error('missing '+s);
for(const s of ["base: 'Gigas'","base: 'Noctis Lucis Caelum'"]) if(!r.includes(s)) throw new Error('missing '+s);
for(const d of ['../../roster/retsu/source/retsu-tripo-rigged.glb','../../roster/kai/source/kai-tripo-rigged.glb'])
 for(let i=0;i<8;i++){const p=new URL(d+'.part0'+i,import.meta.url); if(!existsSync(p)) throw new Error('missing part '+p);}
const doc=readFileSync(new URL('../../docs/RETSU-KAI-IN-GAME-20261223.md',import.meta.url),'utf8');
if(!doc.includes('Hand-tooled tentacles/spider legs: REMOVED')) throw new Error('handtool gate missing');
console.log('retsu-kai-in-game PASS');
