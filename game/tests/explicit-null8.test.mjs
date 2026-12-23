// Explicit-null8 static assertions (2026-12-23). Run: node game/tests/explicit-null8.test.mjs
import { readFileSync, existsSync } from 'node:fs';
import assert from 'node:assert';
const reg = JSON.parse(readFileSync(new URL('../data/explicit-null8-20261223.json', import.meta.url)));
assert.equal(reg.fighters.length, 8);
const expect = { charger:[0,203], kronos:[0,900], deathfang:[0,98], 'ryuji-rock':[8,129],
  koreshi:[0,1080], cainelias:[6,46], bannon:[0,27], vainabel:[57,63] };
for (const f of reg.fighters) {
  assert.deepEqual([f.rows_clip_mapped, f.rows_total], expect[f.id], f.id);
  assert.equal(f.rows.length, f.rows_total, f.id + ' every row listed');
  assert.equal(f.rows.filter(r => r.clip).length, f.rows_clip_mapped, f.id + ' mapped count');
}
const man = JSON.parse(readFileSync(new URL('../assets/anim/t3/doa6_bass/bank-manifest.json', import.meta.url)));
assert.equal(man.slots_wired_candidate, '13/20');
assert.equal(man.clips_held, 606);
for (const [slot, p] of Object.entries(man.picks)) {
  const url = new URL('../assets/anim/t3/doa6_bass/' + p.file, import.meta.url);
  assert.ok(existsSync(url), p.file);
  const clip = JSON.parse(readFileSync(url));
  assert.equal(clip.format, 'wh-anim/1'); assert.equal(clip.slot, slot);
  assert.ok(clip.source.clip.includes('BAS'), slot + ' provenance');
  for (const q of Object.values(clip.rot_xyzw)) for (const v of q) {
    const n = Math.hypot(...v); assert.ok(n > 0.98 && n < 1.02, slot + ' unit quat');
  }
}
const fighter = readFileSync(new URL('../js/fighter.js', import.meta.url), 'utf8');
for (const id of ['charger','kronos','deathfang',"'ryuji-rock'",'koreshi','cainelias','bannon','vainabel'])
  assert.ok(fighter.includes(id + ': null') || fighter.includes(id.replace(/'/g,'') + ': null'), id + ' explicit null retained');
assert.ok(fighter.includes("vainabel: 'doa6_bass'"), 'bass candidate registered');
const t3 = readFileSync(new URL('../js/t3anims.js', import.meta.url), 'utf8');
assert.ok(t3.includes("doa6_bass:    'assets/anim/t3/doa6_bass/'"), 'bank registered');
console.log('explicit-null8 PASS: 8 fighters, 71/2546 rows mapped, bass 13/20 candidate, nulls retained');
// — Muse Cape (explicit-null8 lane)
