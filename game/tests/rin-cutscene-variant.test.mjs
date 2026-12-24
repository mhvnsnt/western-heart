import assert from 'node:assert';
import { RIN_CUTSCENE_VARIANTS, rinCutsceneVariant } from '../js/rin-cutscene-variant.js';
assert.equal(rinCutsceneVariant().id, 'locked-animated');
assert.equal(RIN_CUTSCENE_VARIANTS.lockedAnimated.tPose, false);
assert.equal(RIN_CUTSCENE_VARIANTS.staticSplat.default, false);
assert.equal(RIN_CUTSCENE_VARIANTS.staticSplat.optional, true);
console.log('rin-cutscene-variant PASS');
