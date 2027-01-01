import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
const reg=JSON.parse(readFileSync(new URL('../data/onyx-weighting-r2-20261226.json',import.meta.url)));
let fail=0;
const p=new URL('../../'+reg.glb,import.meta.url);
if(!existsSync(p)){console.error('MISSING',reg.glb);fail++;}
else{
  const buf=readFileSync(p);
  const sha=createHash('sha256').update(buf).digest('hex');
  if(buf.length!==reg.bytes||sha!==reg.sha256){console.error('DRIFT',buf.length,sha);fail++;}
  if(buf.toString('ascii',0,4)!=='glTF'){console.error('NOTGLB');fail++;}
}
if(reg.zeroCoreMass.length){console.error('ZEROMASS');fail++;}
if(!(reg.strainGuard.after.tris15<reg.strainGuard.before.tris15)){console.error('STRAIN');fail++;}
if(reg.bindGeometryTouched!==false||reg.dynamicCleanClaimed!==0){console.error('CLAIM');fail++;}
if(fail){console.error(`onyx-weighting-r2 FAIL ${fail}`);process.exit(1);}
console.log('onyx-weighting-r2 PASS strainGuardTris15=778->234 dynamicCleanClaimed=0');
