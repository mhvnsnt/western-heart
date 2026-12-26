import { readFileSync } from 'fs';
import { createHash } from 'crypto';

const reg = JSON.parse(readFileSync(new URL('../data/cipher-old-card-alt-20261226.json', import.meta.url)));
const card = reg.card;
if (!card || card.id !== 'bf-cipher' || card.role !== 'alternate-old') throw new Error('cipher alternate registry drift');
if (card.alternate !== 'game/assets/portraits/bf-cipher-alt-old.png') throw new Error('cipher alternate path drift');
if (card.exactCopy !== true || card.defaultChanged !== false) throw new Error('cipher exact-copy law drift');

for (const [label, url] of [
  ['alternate', new URL('../assets/portraits/bf-cipher-alt-old.png', import.meta.url)],
  ['proof', new URL('../../docs/proof/cipher-old-card-alt/bf-cipher-alt-old.png', import.meta.url)],
]) {
  const bytes = readFileSync(url);
  const sha = createHash('sha256').update(bytes).digest('hex');
  if (bytes.length !== card.bytes || sha !== card.sha256) throw new Error(`cipher ${label} old card changed`);
}

console.log('cipher-old-card-alt PASS exact=1 bytes=123134');
