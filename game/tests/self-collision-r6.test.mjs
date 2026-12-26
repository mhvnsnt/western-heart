import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const reg=JSON.parse(readFileSync(new URL('../data/self-collision-r6-20261226.json',import.meta.url)));
const paths={diablo:'roster/diablo/attires/attire1/model-rigged.glb',charger:'roster/charger/attires/attire1/model-rigged.glb',dorowani:'roster/dorowani/attires/attire1/source/dorowani-a1-crimson-cheeks-rigged.glb'};
for(const [name,p] of Object.entries(paths)){
  const d=readFileSync(new URL('../../'+p,import.meta.url));
  const sha=createHash('sha256').update(d).digest('hex');
  if(sha!==reg.fighters[name].glb_sha256) throw new Error(name+' glb hash drift');
  if(d.length!==reg.fighters[name].glb_bytes) throw new Error(name+' glb size drift');
}
if(!(reg.fighters.diablo.clearance_after_m['Rightfore-torso']>0)) throw new Error('diablo fore clearance');
if(!(reg.fighters.charger.clearance_after_m['Rightfore-torso']>0)) throw new Error('charger fore clearance');
if(!(reg.fighters.dorowani.clearance_after_m['Leftfore-torso']>0.05)) throw new Error('dorowani fore clearance');
console.log('self-collision-r6 PASS fighters=3 dynamicCleanClaimed=0');
// — Muse Cape
