import {readFileSync} from 'fs';
const reg=JSON.parse(readFileSync(new URL('../data/broken-cards-audit-20261226.json',import.meta.url)));
if(reg.ownerNamedBroken43.length!==43) throw new Error('denominator drift');
if(reg.stillBrokenOnMain!==43) throw new Error('main drift');
if(reg.remainingAfterDioMerge!==42) throw new Error('remaining drift');
if(reg.remainingIds.includes('dio')) throw new Error('Dio fixed in PR2187');
if(!reg.remainingIds.includes('slice')) throw new Error('Slice card still broken');
console.log('broken-cards PASS named=43 main=43 dio=pr2187 remaining=42');
// — Muse Cape
