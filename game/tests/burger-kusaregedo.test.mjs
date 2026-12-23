/* Burger Kusaregedo decoded-data completion (2026-12-23): real SSV sprite
 * actions + SSVI frame data wired per form, no donor substitution.
 * — Muse Cape */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const J = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));
const K = J('../assets/anim/kusaregedo/kusaregedo.json');
const kits = [
  ['burger-speed-demon', 493, 20, 17],
  ['burger-the-mouth', 494, 20, 16],
  ['burger-demon', 514, 42, 33],
];
test('kusaregedo sheet/json: real actions with frames', () => {
  assert.ok(fs.existsSync(new URL('../assets/anim/kusaregedo/kusaregedo-sheet.png', import.meta.url)));
  assert.equal(Object.keys(K.actions).length, 28);
  assert.ok(K.sprites_packed >= 190);
  for (const [aid, act] of Object.entries(K.actions)) {
    assert.ok(act.frames.length > 0, `action ${aid} frames`);
    assert.ok(act.frames.some(f => f.rect), `action ${aid} sheet rects`);
  }
  const withHit = Object.values(K.actions).filter(a => a.hitbox_union_m);
  assert.ok(withHit.length >= 15, `clsn1 unions ${withHit.length}`);
});
for (const [fid, rows, yokai, sprite] of kits) {
  test(`${fid}: rows/yokai/sprite-wired/slotted`, () => {
    const ms = J(`../assets/movesets/${fid}.json`);
    assert.equal(Object.keys(ms.moves).length, rows);
    const targets = new Set(Object.values(ms.slots));
    const yok = Object.entries(ms.moves).filter(([, m]) => m.samsho_move);
    assert.equal(yok.length, yokai);
    for (const [k] of yok) assert.ok(targets.has(k), `${fid} yokai ${k} slotted`);
    const spr = yok.filter(([, m]) => m.sprite_anim);
    assert.equal(spr.length, sprite);
    for (const [k, m] of spr) {
      const aid = m.sprite_anim.split(':')[1];
      assert.ok(K.actions[aid], `${fid} ${k} action ${aid} in kusaregedo.json`);
      assert.ok(m.startup > 0 && m.active > 0 && m.recovery > 0, `${fid} ${k} timing`);
    }
    // WH-canon rows are honestly procedural, never donor-labelled
    for (const [, m] of yok.filter(([, m]) => !m.sprite_anim)) {
      assert.match(m.anim_source, /wh-canon-procedural/);
    }
    // SSVI startups exact (tempo-scaled): 5A=14f base
    const slap = ms.moves['ground-slap'];
    if (slap) assert.equal(slap.ssvi_startup_frames, 14);
  });
}
test('runtime hook present', () => {
  const fighter = fs.readFileSync(new URL('../js/fighter.js', import.meta.url), 'utf8');
  assert.match(fighter, /KusaregedoSprite/);
  const rt = fs.readFileSync(new URL('../js/kusaregedo-sprite.js', import.meta.url), 'utf8');
  assert.match(rt, /kusaregedo-sheet\.png/);
  assert.match(rt, /clsn1/);
});
