import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
const reg=JSON.parse(readFileSync(new URL('../data/onyx-attires-clean-r6-20261226.json',import.meta.url)));
let fail=0;
if(reg.attires.length!==4){console.error('COUNT');fail++;}
for(const a of reg.attires){
 const p=new URL('../../'+a.glb,import.meta.url);
 if(!existsSync(p)){console.error('MISSING',a.glb);fail++;continue;}
 const buf=readFileSync(p);
 if(buf.length!==a.glbBytes||createHash('sha256').update(buf).digest('hex')!==a.glbSha256){console.error('DRIFT',a.label);fail++;}
 if(a.joints!==58){console.error('JOINTS',a.label);fail++;}
 if(a.after.bleedMass!==0){console.error('BLEED',a.label);fail++;}
 if(!(a.after.guard.seamMeanMm<a.before.guard.seamMeanMm)){console.error('SEAM NOT IMPROVED',a.label);fail++;}
 if(!(a.after.guard.seamOver1cm<a.before.guard.seamOver1cm)){console.error('TEARS NOT IMPROVED',a.label);fail++;}
}
if(!existsSync(new URL('../../docs/proof/onyx-attires-clean-r6/onyx-attires-clean-r6-sheet.png',import.meta.url))){console.error('MISSING PROOF');fail++;}
if(reg.dynamicCleanClaimed!==0){console.error('CLAIM');fail++;}
if(fail){console.error(`onyx-attires-clean-r6 FAIL ${fail}`);process.exit(1);}
console.log('onyx-attires-clean-r6 PASS attires=4 bleed=0 seamImproved=4/4 dynamicCleanClaimed=0');
