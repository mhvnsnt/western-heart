// Explicit-null8 static assertions (2026-12-23). Run: node game/tests/explicit-null8.test.mjs
import { readFileSync, existsSync } from 'node:fs';
import assert from 'node:assert';
const reg = JSON.parse(readFileSync(new URL('../data/explicit-null8-20261223.json', import.meta.url)));
assert.equal(reg.fighters.length, 8);
const expect = { charger:[0,203], kronos:[0,900], deathfang:[0,98], 'ryuji-rock':[12,129],
  koreshi:[0,1080], cainelias:[8,46], bannon:[0,27], vainabel:[57,63] };
for (const f of reg.fighters) {
  assert.deepEqual([f.rows_clip_mapped, f.rows_total], expect[f.id], f.id);
  assert.equal(f.rows.length, f.rows_total, f.id + ' every row listed');
  assert.equal(f.rows.filter(r => r.clip).length, f.rows_clip_mapped, f.id + ' mapped count');
}
const man = JSON.parse(readFileSync(new URL('../assets/anim/t3/doa6_bass/bank-manifest.json', import.meta.url)));
assert.equal(man.slots_wired_candidate, '16/20'); assert.equal(man.live_bound, true);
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
for (const id of ['charger','kronos','deathfang','koreshi','bannon'])
  assert.ok(fighter.includes(id + ': null'), id + ' explicit null retained');
for (const bind of ["vainabel: 'doa6_bass'", "cainelias: 'nomercy_undertaker'", "'ryuji-rock': 'nomercy_rock'"])
  assert.ok(fighter.includes(bind), bind + ' live-bound');
for (const bank of ['nomercy_undertaker','nomercy_rock']) {
  const m = JSON.parse(readFileSync(new URL('../assets/anim/t3/'+bank+'/bank-manifest.json', import.meta.url)));
  assert.equal(m.live_bound, true, bank);
  for (const [slot, rec] of Object.entries(m.slots)) {
    const clip = JSON.parse(readFileSync(new URL('../assets/anim/t3/'+bank+'/'+rec.file, import.meta.url)));
    assert.equal(clip.format, 'wh-anim/1'); assert.ok(rec.fk_mean_err_m < 0.2, bank+' '+slot+' fk err');
    for (const q of Object.values(clip.rot_xyzw)) for (const v of q)
      assert.ok(Math.hypot(...v) > 0.98 && Math.hypot(...v) < 1.02, bank+' '+slot+' unit quat');
  }
}
const t3 = readFileSync(new URL('../js/t3anims.js', import.meta.url), 'utf8');
assert.ok(t3.includes("doa6_bass:    'assets/anim/t3/doa6_bass/'"), 'bank registered');
console.log('explicit-null8 PASS: 8 fighters, 77/2546 rows mapped, bass 16/20 LIVE, nomercy banks LIVE, 5 nulls retained');
// — Muse Cape (explicit-null8 lane)
