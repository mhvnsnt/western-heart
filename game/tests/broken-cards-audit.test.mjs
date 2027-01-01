import {readFileSync} from 'fs';
const reg=JSON.parse(readFileSync(new URL('../data/broken-cards-audit-20261226.json',import.meta.url)));
if(reg.ownerNamedBroken43.length!==43) throw new Error('denominator drift');
if(reg.stillBrokenOnMain!==41) throw new Error('main drift');
if(reg.remainingAfterDioMerge!==40) throw new Error('remaining drift');
if(reg.remainingIds.includes('dio')) throw new Error('Dio fixed in PR2187');
for(const id of ['bf-onyx','bf-echo']) if(reg.remainingIds.includes(id)) throw new Error(id+' owner-approved keep');
if(!reg.remainingIds.includes('slice')) throw new Error('Slice card still broken');
console.log('broken-cards PASS named=43 mainBroken=41 dio=pr2187 onyxEcho=approved-keep remaining=40');
// — Muse Cape
