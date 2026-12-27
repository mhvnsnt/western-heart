import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
const reg=JSON.parse(readFileSync(new URL('../data/onyx-attire-reorder-20261226.json',import.meta.url)));
let fail=0;
const want=['SPIKED','CORSET','STRAIGHTJACKET','STREET'];
if(reg.attires.map(a=>a.label).join()!==want.join()){console.error('ORDER');fail++;}
for(const a of reg.attires){
  const p=new URL('../../'+a.glb,import.meta.url);
  if(!existsSync(p)){console.error('MISSING',a.glb);fail++;continue;}
  const buf=readFileSync(p);
  if(buf.length!==a.glbBytes||createHash('sha256').update(buf).digest('hex')!==a.glbSha256){console.error('DRIFT',a.label);fail++;}
}
if(reg.mainAttires.join()!=='1,2,3'||reg.unusedAttires.join()!=='4'){console.error('MAIN/UNUSED');fail++;}
const attires=readFileSync(new URL('../js/attires.js',import.meta.url),'utf8');
for(const s of ['ATTIRE 1 · SPIKED','ATTIRE 2 · CORSET','ATTIRE 3 · STRAIGHTJACKET','ATTIRE 4 · STREET (UNUSED','pending: true']){
  if(!attires.includes(s)){console.error('PICKER',s);fail++;}
}
if(reg.automatedCutAttempt.shipped!==false){console.error('CUT CLAIM');fail++;}
if(reg.dynamicCleanClaimed!==0){console.error('CLAIM');fail++;}
if(fail){console.error(`onyx-attire-reorder FAIL ${fail}`);process.exit(1);}
console.log('onyx-attire-reorder PASS order=spiked,corset,straightjacket,street-unused main=1,2,3 unused=4');
