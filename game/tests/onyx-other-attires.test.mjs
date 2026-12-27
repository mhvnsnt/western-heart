import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
const reg=JSON.parse(readFileSync(new URL('../data/onyx-other-attires-20261226.json',import.meta.url)));
let fail=0;
if(reg.attires.length!==3){console.error('ATTIRE COUNT');fail++;}
for(const a of reg.attires){
  const p=new URL('../../'+a.glb,import.meta.url);
  if(!existsSync(p)){console.error('MISSING GLB',a.glb);fail++;continue;}
  const buf=readFileSync(p);const sha=createHash('sha256').update(buf).digest('hex');
  if(buf.length!==a.glbBytes||sha!==a.glbSha256){console.error('GLB DRIFT',a.label,buf.length,sha);fail++;}
  if(a.joints!==58||a.coreZeroMass.length!==0){console.error('RIG',a.label);fail++;}
  if(!a.geometryTextureIdenticalToSource){console.error('QUALITY DROP',a.label);fail++;}
  if(!(a.guardRigged.tris15<a.guardSource.tris15)){console.error('GUARD NOT IMPROVED',a.label);fail++;}
  if(!a.weightCleanup||a.weightCleanup.incompatibleMassAfter!==0){console.error('INCOMPATIBLE WEIGHT MASS',a.label);fail++;}
  if(!(a.weightCleanup.guardAfter.tris15<a.weightCleanup.guardBefore.tris15)){console.error('CLEANUP GUARD NOT IMPROVED',a.label);fail++;}
  if(a.weightCleanup.islandStretchAfter.over1_3!==undefined&&a.weightCleanup.islandStretchAfter['over1.3']!==0){console.error('ISLAND STRETCH',a.label);fail++;}
  if(!a.evenCleaner){console.error('NO EVEN CLEANER',a.label);fail++;}
  else{
    if(a.evenCleaner.armHipLegMassAfter!==0){console.error('ARM HIP LEG MASS',a.label);fail++;}
    if(!(a.evenCleaner.coincidentSeamGuardAfter.meanMm<a.evenCleaner.coincidentSeamGuardBefore.meanMm)){console.error('SEAM NOT IMPROVED',a.label);fail++;}
    if(!(a.evenCleaner.coincidentSeamGuardAfter.over1cm<a.evenCleaner.coincidentSeamGuardBefore.over1cm)){console.error('SEAM OVER1CM NOT IMPROVED',a.label);fail++;}
    if(a.evenCleaner.legAfter.tris15!==a.evenCleaner.legBefore.tris15){console.error('LEG REGRESSED',a.label);fail++;}
    if(a.evenCleaner.coreZeroMass.length!==0){console.error('CORE ZERO',a.label);fail++;}
  }
}
const assets=readFileSync(new URL('../js/assets.js',import.meta.url),'utf8');
const attires=readFileSync(new URL('../js/attires.js',import.meta.url),'utf8');
for(const k of ['bf-onyx-attire2','bf-onyx-attire3']){
  if(!assets.includes(k)||!attires.includes(k)){console.error('NOT WIRED',k);fail++;}
}
for(const f of ['onyx-other-attires-sheet.png','onyx-base-guard-rigged.png','onyx-corset-guard-rigged.png','onyx-straightjacket-guard-rigged.png','onyx-weight-cleanup-sheet.png','onyx-even-cleaner-sheet.png']){
  if(!existsSync(new URL('../../docs/proof/onyx-other-attires/'+f,import.meta.url))){console.error('MISSING PROOF',f);fail++;}
}
if(reg.dynamicCleanClaimed!==0){console.error('CLAIM');fail++;}
if(fail){console.error(`onyx-other-attires FAIL ${fail}`);process.exit(1);}
console.log('onyx-other-attires PASS attires=3 joints=58 guardImproved=3/3 dynamicCleanClaimed=0');
