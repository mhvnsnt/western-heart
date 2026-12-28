import {readFileSync} from 'fs';
import {createHash} from 'crypto';
const reg=JSON.parse(readFileSync(new URL('../data/dio-revert-r2-20261226.json',import.meta.url)));
const glb=readFileSync(new URL('../../roster/dio/attires/attire1/source/dio-a1-jade-god-rigged-refit.glb',import.meta.url));
const sha=createHash('sha256').update(glb).digest('hex');
if(sha!==reg.restoredSha256) throw new Error(`Dio GLB drifted from owner-approved R1: ${sha}`);
if(glb.length!==reg.restoredBytes) throw new Error('Dio GLB size drift');
console.log('dio-revert-r2 PASS restored=R1 animations=bank baked=false');
// — Muse Cape
