import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { kusaregedoClipForMove, KUSAREGEDO_FORMS } from '../js/kusaregedo-3d.js';
const man = JSON.parse(readFileSync(new URL('../assets/anim/kusaregedo/kusaregedo-3d.json', import.meta.url)));
assert.equal(man.bones.length, 13);
assert.ok(man.verts > 5000 && man.tris > 10000);
for (const c of ['stance','walk','ground_slap','bone_slash','tongue_lash','heretic_brand','vomit','flying_head','throw','crouch'])
  assert.ok(man.clips[c] && man.clips[c].duration_s > 0, c);
assert.equal(kusaregedoClipForMove({ sprite_anim: 'kusaregedo:240' }), 'bone_slash');
assert.equal(kusaregedoClipForMove({ sprite_anim: 'kusaregedo:9999' }), null);
assert.equal(kusaregedoClipForMove({}), null);
assert.ok(KUSAREGEDO_FORMS['burger-demon'].scale > KUSAREGEDO_FORMS['burger-speed-demon'].scale);
const glb = readFileSync(new URL('../assets/anim/kusaregedo/kusaregedo-3d.glb', import.meta.url));
assert.equal(glb.readUInt32LE(0), 0x46546c67);
console.log('kusaregedo-3d PASS', man.verts, 'verts', Object.keys(man.clips).length, 'clips');
