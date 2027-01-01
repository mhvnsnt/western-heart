import {readFileSync} from 'fs';
import {createHash} from 'crypto';
const reg=JSON.parse(readFileSync(new URL('../data/onyx-echo-card-lock-20261226.json',import.meta.url)));
const audit=JSON.parse(readFileSync(new URL('../data/broken-cards-audit-20261226.json',import.meta.url)));
if(reg.cards.length!==2) throw new Error('denominator drift');
for(const card of reg.cards){
  const bytes=readFileSync(new URL('../assets/portraits/'+card.id+'.png',import.meta.url));
  const sha=createHash('sha256').update(bytes).digest('hex');
  if(bytes.length!==card.bytes||sha!==card.sha256) throw new Error(card.id+' approved card changed');
  if(audit.remainingIds.includes(card.id)) throw new Error(card.id+' still in remaining');
  const row=audit.rows.find(r=>r.id===card.id);
  if(!row||row.status!=='owner-approved-keep-locked') throw new Error(card.id+' audit status drift');
}
if(audit.remainingIds.length!==40||audit.remainingAfterDioMerge!==40) throw new Error('remaining drift');
console.log('onyx-echo-card-lock PASS approved=2 remaining=40');
