// Receiver pairing ordering test — Dec 30, 2026 (Muse Fringe).
// Pure logic only: imports the headless module, no game code, no clips.
// Run: node game/tests/receiver-situation.test.mjs
import assert from 'node:assert';
import { t7ReceiverSituation, t7ReceiverTries } from '../js/receiver-situation.js';

let n = 0;
const eq = (got, want, label) => { assert.deepEqual(got, want, label); n++; };

// Paired hit, front: front slot, no fallback needed.
eq(t7ReceiverTries({ dx: 2, dz: 0, facing: 1 }), ['front'], 'hit front');
eq(t7ReceiverTries({ crouch: true, dx: 2, dz: 0, facing: 1 }), ['crouch_front', 'front'], 'hit crouch front');

// Paired block: guard beats counter, block never falls back to front.
eq(t7ReceiverTries({ guarded: true, counter: true, dx: 2, dz: 0, facing: 1 }), ['block'], 'block beats counter');
eq(t7ReceiverTries({ guarded: true, crouch: true }), ['crouch_block', 'block'], 'crouch block');

// THE Dec-30 fix: counter-hit receiver wins over side/back geometry.
eq(t7ReceiverTries({ counter: true, dx: 0, dz: -2, facing: 1 }), ['counter', 'front'], 'counter from left');
eq(t7ReceiverTries({ counter: true, dx: 0, dz: 2, facing: 1 }), ['counter', 'front'], 'counter from right');
eq(t7ReceiverTries({ counter: true, dx: -2, dz: 0, facing: 1 }), ['counter', 'front'], 'counter from back');
eq(t7ReceiverTries({ counter: true, crouch: true, dx: -2, dz: 0, facing: 1 }),
  ['crouch_counter', 'counter', 'crouch', 'front'], 'crouch counter from back');

// Launch/juggle, ground, wall: UNMAPPED in the 12-slot T7 record, so
// no T7 pick — existing air/knockdown/wallsplat state clip stays,
// never a standing chain on an airborne/grounded/wall body.
eq(t7ReceiverTries({ airborne: true, counter: true, dx: 2, dz: 0, facing: 1 }), [], 'airborne receiver unmapped');
eq(t7ReceiverTries({ down: true, dx: 2, dz: 0, facing: 1 }), [], 'down receiver unmapped');
eq(t7ReceiverTries({ wallSplat: true, counter: true, dx: 2, dz: 0, facing: 1 }), [], 'wall receiver unmapped');
eq(t7ReceiverSituation({ airborne: true, down: true }), 'air', 'air before down');
eq(t7ReceiverSituation({ guarded: true, airborne: true }), 'block', 'guard before air');

// Directional geometry unchanged from the pre-fix inline code.
eq(t7ReceiverTries({ dx: -2, dz: 0, facing: 1 }), ['back', 'front'], 'back');
eq(t7ReceiverTries({ dx: 0, dz: 2, facing: 1 }), ['right', 'front'], 'right');
eq(t7ReceiverTries({ dx: 0, dz: -2, facing: 1 }), ['left', 'front'], 'left');
eq(t7ReceiverTries({ dx: 2, dz: 0, facing: -1 }), ['back', 'front'], 'back facing -1');
eq(t7ReceiverTries({ dx: 0, dz: 2, facing: -1 }), ['left', 'front'], 'left facing -1');
eq(t7ReceiverTries({ crouch: true, dx: -2, dz: 0, facing: 1 }),
  ['crouch_back', 'back', 'crouch', 'front'], 'crouch back');

// Exhaustive sweep: only real 12-slot names (+ old 'crouch' fallback)
// are ever returned, across every flag/geometry combination.
const REAL = new Set(['block', 'front', 'back', 'left', 'right', 'counter', 'crouch',
  'crouch_block', 'crouch_front', 'crouch_back', 'crouch_left', 'crouch_right', 'crouch_counter']);
for (const guarded of [false, true]) for (const counter of [false, true])
  for (const crouch of [false, true]) for (const airborne of [false, true])
    for (const down of [false, true]) for (const wallSplat of [false, true])
      for (const facing of [1, -1])
        for (const [dx, dz] of [[2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [0, 0]])
          for (const s of t7ReceiverTries({ guarded, counter, crouch, airborne, down, wallSplat, dx, dz, facing }))
            assert.ok(REAL.has(s), 'invented slot name: ' + s);
n++;

console.log(`receiver-situation: ${n}/${n} PASS`);
