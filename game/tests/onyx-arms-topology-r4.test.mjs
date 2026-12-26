import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
const reg=JSON.parse(readFileSync(new URL('../data/onyx-arms-topology-r4-20261226.json',import.meta.url)));
let fail=0;
const p=new URL('../../'+reg.glb,import.meta.url);
if(!existsSync(p)){console.error('MISSING',reg.glb);fail++;}
else{
  const buf=readFileSync(p);
  const sha=createHash('sha256').update(buf).digest('hex');
  if(buf.length!==reg.bytes||sha!==reg.sha256){console.error('DRIFT',buf.length,sha);fail++;}
  if(buf.toString('ascii',0,4)!=='glTF'){console.error('NOTGLB');fail++;}
}
if(reg.doubleSided!==true){console.error('DOUBLESIDED');fail++;}
for(const pose of ['guard','extreme','arms-up','elbow']){
  const b=reg.evalR3[pose],a=reg.evalR4[pose];
  if(!(a.seamSepMeanMm<b.seamSepMeanMm/4)){console.error('SEAM',pose,b.seamSepMeanMm,a.seamSepMeanMm);fail++;}
  if(a.seamOver1cm!==0){console.error('SEAM1CM',pose,a.seamOver1cm);fail++;}
}
if(reg.bindGeometryTouched!==false||reg.dynamicCleanClaimed!==0){console.error('CLAIM');fail++;}
if(fail){console.error(`onyx-arms-topology-r4 FAIL ${fail}`);process.exit(1);}
console.log('onyx-arms-topology-r4 PASS seamGuardMm=13.38->1.61 seamOver1cm=225->0 dynamicCleanClaimed=0');
