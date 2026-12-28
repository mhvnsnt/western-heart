import {readFileSync} from 'fs';
import {createHash} from 'crypto';
const reg=JSON.parse(readFileSync(new URL('../data/dio-card-20261226.json',import.meta.url)));
const card=readFileSync(new URL('../assets/portraits/dio.png',import.meta.url));
const sha=createHash('sha256').update(card).digest('hex');
if(sha===reg.oldCard.sha256) throw new Error('Dio card regressed to broken hair/claw crop');
if(sha!==reg.newCard.sha256) throw new Error(`Dio card drifted from new-card hash: ${sha}`);
if(card.length!==reg.newCard.bytes) throw new Error('Dio card size drift');
console.log('dio-card PASS broken43=true new=768x768 source=approved-R1');
// — Muse Cape
