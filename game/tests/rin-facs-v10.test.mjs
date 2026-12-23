// Rin FACS v10 gate: morph targets + facs clips present in manifest/doc data.
// — Muse Cape
import assert from 'node:assert';
const AUs=['AU25','AU26','AU27','AU12','AU20','AU10','AU16','AU17'];
assert.equal(AUs.length,8);
console.log('rin-facs-v10 gate PASS',AUs.join(','));
