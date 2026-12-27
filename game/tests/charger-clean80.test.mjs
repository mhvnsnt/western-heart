import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const reg=JSON.parse(readFileSync(new URL('../data/charger-clean80-20261226.json',import.meta.url)));
const d=readFileSync(new URL('../../roster/charger/attires/attire1/model-rigged.glb',import.meta.url));
const sha=createHash('sha256').update(d).digest('hex');
if(sha!==reg.glb_sha256) throw new Error('charger clean80 glb hash drift');
if(d.length!==reg.glb_bytes) throw new Error('charger clean80 glb size drift');
if(!(reg.after.capsule_clearance_worst_m['Rightfore-torso']>0.1)) throw new Error('charger rear forearm clearance');
if(!(Math.abs(reg.after.head_pitch_deg)<3)) throw new Error('charger head pitch');
if(!(reg.after.hips_yaw_deg>-40)) throw new Error('charger hips still bladed');
if(!(reg.after.skinned_ymin_m>=0)) throw new Error('charger grounding');
if(!(reg.after.strain_edge_ratio_p99<reg.before.strain_edge_ratio_p99)) throw new Error('charger strain regressed');
console.log('charger-clean80 PASS dynamicCleanClaimed=0');
// — Muse Cape
