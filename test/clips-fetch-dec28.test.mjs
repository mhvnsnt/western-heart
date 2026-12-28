import assert from 'node:assert';
import { readFileSync } from 'node:fs';

const reg = JSON.parse(readFileSync(new URL(
  '../game/data/weapons/wwe2k26-interaction-clips-registry.json',
  import.meta.url), 'utf8'));

assert.equal(reg.rows.length, 183);
assert.deepEqual(reg.held_exact.relevant_by_status,
  { 'file-known': 56, unlinked: 114, verified: 13 });
assert.deepEqual(reg.held_exact.relevant_verified_distinct_motions,
  [154, 155, 843]);
assert.equal(reg.held_exact.relevant_file_known_banks.length, 20);
assert.equal(reg.held_exact.wwe2k26_decoded_clips_in_bannon_bank, 5277);
assert.equal(reg.held_exact.tekken8_clip_mesh_arena_bytes, '0/43');
assert.equal(reg.held_exact.sf6_clip_mesh_bytes, 0);
for (const r of reg.rows.filter((x) => x.clip_status === 'verified')) {
  assert.ok(r.clip_file && r.clip_hashes.length > 0, r.name);
}
console.log('clips-fetch-dec28 PASS');
