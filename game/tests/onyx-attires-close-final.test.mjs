import fs from 'node:fs';
const reg=JSON.parse(fs.readFileSync(new URL('../data/onyx-attires-close-final-20261226.json',import.meta.url)));
if(reg.length!==4) throw new Error('attires!=4');
for(const a of reg){
  if(a.scoreFinal>a.scoreR6+0.01) throw new Error(`attire${a.slot} shipped worse than R6`);
  if(a.after.guard.seamMeanMm>1) throw new Error(`attire${a.slot} guard seam mean >1mm`);
}
console.log('onyx-attires-close-final PASS attires=4 shippedWorse=0 dynamicCleanClaimed=0');
