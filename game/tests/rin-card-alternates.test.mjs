import assert from 'node:assert';
import {getCardConfig} from '../js/select-cards.js';
const rin=getCardConfig('rin');
assert.equal(rin.portrait,'assets/portraits/rin.png'); // zoom-head default
assert.equal(rin.alternates.length,2);
assert.deepEqual(rin.alternates.map(a=>a.portrait),
  ['assets/portraits/rin-alt-old-v2.png','assets/portraits/rin-alt-v1.png']);
assert.match(rin.alternates[1].label,/V1/);
console.log('rin card alternates PASS default + V2 + V1');
