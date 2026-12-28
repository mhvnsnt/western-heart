import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const reg=JSON.parse(readFileSync(new URL('../data/diablo-clean80-20261226.json',import.meta.url)));
const d=readFileSync(new URL('../../'+reg.fighter.path,import.meta.url));
const sha=createHash('sha256').update(d).digest('hex');
if(sha!==reg.fighter.sha256) throw new Error('diablo glb hash drift');
if(d.length!==reg.fighter.bytes) throw new Error('diablo glb size drift');
if(!(reg.fighter.capsuleClearanceWorstM['Rightfore-torso']>0.03)) throw new Error('right fore clearance');
if(!(reg.fighter.capsuleClearanceWorstM['Leftfore-torso']>0.15)) throw new Error('left fore clearance');
if(!(reg.fighter.handHeightsM[0]>1.1&&reg.fighter.handHeightsM[1]>0.94)) throw new Error('guard height');
if(!(Math.abs(reg.fighter.headPitchDeg)<3)) throw new Error('head pitch');
console.log('diablo-clean80 PASS dynamicCleanClaimed=0');
// — Muse Cape
