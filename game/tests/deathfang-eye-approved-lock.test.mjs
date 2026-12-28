import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert';
// Deathfang eye OWNER-APPROVED 2026-12-26 (R7, lowered 5mm, thumbs-up).
// Bake-lock: approved eye is baked into this exact GLB; any byte change FAILS.
// Future owner-named Deathfang fixes must preserve the eye spec verbatim and
// re-lock the new hash in the same commit. See docs/DEATHFANG-EYE-APPROVED-LOCK-20261226.md
const lock = JSON.parse(readFileSync(new URL('../data/deathfang-eye-approved-lock.json', import.meta.url)));
assert.equal(lock.status, 'OWNER-APPROVED-EYE-LOCKED');
assert.equal(lock.eye.default, 'gnm-seated-almond');
assert.equal(lock.eye.centerWorld.y, 1.623, 'approved eye height changed');
assert.equal(lock.eye.paintedEyeTexture, 'removed', 'flat painted eye must stay removed');
const glb = readFileSync(new URL('../../' + lock.path, import.meta.url));
assert.equal(glb.length, lock.bytes, 'deathfang locked GLB byte size changed');
const sha = createHash('sha256').update(glb).digest('hex');
assert.equal(sha, lock.sha256, 'deathfang approved-eye GLB hash changed - regression blocked');
// Eye spec baked in GLB JSON chunk: joints, eyelid mesh, blink morph + clip.
assert.equal(glb.toString('ascii', 0, 4), 'glTF');
const jsonLen = glb.readUInt32LE(12);
const g = JSON.parse(glb.toString('utf8', 20, 20 + jsonLen));
for (const side of ['LeftEye', 'RightEye']) {
  const node = g.nodes.find((n) => n.name === side);
  assert.ok(node, side + ' joint missing from GLB');
  assert.deepEqual(node.translation, lock.eye.jointLocalTranslation[side], side + ' seated position drifted');
}
const lids = g.meshes.find((m) => m.name === lock.eye.eyelidMesh);
assert.ok(lids, 'eyelid mesh missing from GLB');
assert.ok(lids.primitives.every((p) => (p.targets || []).length >= 1), 'blink morph target missing');
assert.ok((lids.extras?.targetNames || []).includes('blink'), 'blink morph name missing');
assert.ok(g.animations.some((a) => a.name === 'blink'), 'blink clip missing');
console.log('deathfang-eye-approved-lock PASS sha256=' + sha.slice(0, 12) + ' eye=seated-almond y=1.623 blink=morph+clip');
