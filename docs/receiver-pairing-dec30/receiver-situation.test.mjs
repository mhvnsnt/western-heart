import assert from 'node:assert';
import { receiverSituation, receiverSlotTries } from './receiver-situation.js';
assert.equal(receiverSituation({guarded:true,counter:true}),'block');
assert.equal(receiverSituation({counter:true,side:'left'}),'counter'); // was 'left' pre-fix
assert.equal(receiverSituation({counter:true,side:'back'}),'counter');
assert.equal(receiverSituation({airborne:true,counter:true}),'air');
assert.equal(receiverSituation({down:true}),'down');
assert.equal(receiverSituation({nearWall:true,wallSplat:true,counter:true}),'wall');
assert.deepEqual(receiverSlotTries({crouch:true,side:'back'}),['crouch_back','back','crouch','front']);
assert.deepEqual(receiverSlotTries({airborne:true}),['air','launch']);
assert.deepEqual(receiverSlotTries({down:true}),['down','knockdown']);
console.log('receiver-situation: 8/8 PASS');
