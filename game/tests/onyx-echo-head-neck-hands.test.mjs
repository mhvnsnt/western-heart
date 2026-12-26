import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
const reg=JSON.parse(readFileSync(new URL('../data/onyx-echo-head-neck-hands-20261226.json',import.meta.url)));
let fail=0;
for(const [id,f] of Object.entries(reg.fighters)){
  const p=new URL('../../'+f.glb,import.meta.url);
  if(!existsSync(p)){console.error('MISSING',id,f.glb);fail++;continue;}
  const buf=readFileSync(p);
  const sha=createHash('sha256').update(buf).digest('hex');
  if(buf.length!==f.bytes||sha!==f.sha256){console.error('DRIFT',id,buf.length,sha);fail++;}
  if(buf.toString('ascii',0,4)!=='glTF'){console.error('NOTGLB',id);fail++;}
  if(f.zeroCoreMass.length){console.error('ZEROMASS',id);fail++;}
}
if(reg.bindGeometryTouched!==false||reg.dynamicCleanClaimed!==0){console.error('CLAIM');fail++;}
if(fail){console.error(`onyx-echo-head-neck-hands FAIL ${fail}`);process.exit(1);}
console.log('onyx-echo-head-neck-hands PASS fighters=2 dynamicCleanClaimed=0');
