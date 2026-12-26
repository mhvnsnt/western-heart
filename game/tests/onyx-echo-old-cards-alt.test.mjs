import {readFileSync} from 'fs';
import {createHash} from 'crypto';
const reg=JSON.parse(readFileSync(new URL('../data/onyx-echo-old-cards-alt-20261226.json',import.meta.url)));
const selectCards=readFileSync(new URL('../js/select-cards.js',import.meta.url),'utf8');
for(const card of reg.cards){
  const alt=readFileSync(new URL(`../assets/portraits/${card.id}-alt-old.png`,import.meta.url));
  const sha=createHash('sha256').update(alt).digest('hex');
  if(sha!==card.sha256) throw new Error(`${card.id} old-card alternate drifted: ${sha}`);
  if(alt.length!==card.bytes) throw new Error(`${card.id} old-card alternate size drift`);
  if(!selectCards.includes(`assets/portraits/${card.id}-alt-old.png`)) throw new Error(`${card.id} alternate not wired in select-cards.js`);
}
console.log('onyx-echo-old-cards-alt PASS alternates=2 exact=true');
// — Muse Cape
