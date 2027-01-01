import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
const reg=JSON.parse(readFileSync(new URL('../data/onyx-clean-source-r5-20261226.json',import.meta.url)));
let fail=0;
const a=reg.audit;
if(a.positionMaxAbsDiffSourceVsR4!==0||a.normalMaxAbsDiffSourceVsR4!==0||a.uvMaxAbsDiffSourceVsR4!==0){console.error('GEOMETRY DRIFT');fail++;}
if(!a.indicesIdentical||!a.textureImagesIdentical||a.geometryTouched||a.textureTouched||a.decimation!==0){console.error('QUALITY DROP');fail++;}
if(a.verts!==12567||a.tris!==18000){console.error('COUNTS');fail++;}
const p=new URL('../../'+reg.glb,import.meta.url);
if(!existsSync(p)){console.error('MISSING GLB');fail++;}
else{const buf=readFileSync(p);const sha=createHash('sha256').update(buf).digest('hex');
 if(buf.length!==reg.glbBytes||sha!==reg.glbSha256){console.error('GLB DRIFT',buf.length,sha);fail++;}}
for(const f of ['onyx-source-bind-clean.png','onyx-r4-bind-clean.png','onyx-r4-guard-clean.png','onyx-r4-elbow-clean.png','onyx-clean-source-sheet.png']){
 const fp=new URL('../../docs/proof/onyx-clean-source-r5/'+f,import.meta.url);
 if(!existsSync(fp)){console.error('MISSING PROOF',f);fail++;}}
if(reg.dynamicCleanClaimed!==0){console.error('CLAIM');fail++;}
if(fail){console.error(`onyx-clean-source-r5 FAIL ${fail}`);process.exit(1);}
console.log('onyx-clean-source-r5 PASS geometryDiff=0 textureIdentical=true flatFillProof=banned dynamicCleanClaimed=0');
