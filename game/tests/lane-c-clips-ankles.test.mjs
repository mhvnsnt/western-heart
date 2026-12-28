/* Lane C 2026-12-27: failed-unchanged missing stance/walk/light + ankle
   families. Pins the own-bank wiring (no generic/shared fallback), the
   verbatim graph-slot bakes, the bank row-slot light fills, and the
   explicit UNMAPPED fighters (zen/vainabel). Dynamic ankle/clip numbers
   are measured by tools/anim/roster_dynamic_gate.mjs (see
   docs/LANE-C-CLIPS-ANKLES-20261227.md); this test pins the wiring the
   gate measures through. — Muse Cape (lane C) */
import { test } from 'node:test';
import assert from 'node:assert';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (p) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));
const src = (p) => readFileSync(join(ROOT, p), 'utf8');

const OWN_BANKS = {
  kinpo: 'asuka', cyborgx: 'alisa', bruno: 'miguel', slice: 'dragunov',
  waterfall: 't7_mut', scimitar: 't7_arb', michiko: 't7_ltn',
};

test('missing-clip fighters bind their OWN base bank, never a shared proxy', async () => {
  await import(join(ROOT, 'tools/anim/node_game_env.mjs'));
  const F = await import(join(ROOT, 'game/js/fighter.js'));
  const M = await import(join(ROOT, 'game/js/movesets.js'));
  await M.loadFighterMovesets();
  for (const [fid, bank] of Object.entries(OWN_BANKS))
    assert.equal(F.bankIdFor(fid, fid), bank, `${fid} -> ${bank}`);
  assert.equal(F.ownSlotBankFor('slice'), 't7_dra', 'slice own T7 stance/walk layer');
  // Explicit UNMAPPED: no in-repo stance/walk/light bytes exist for these
  // bases (zen = private VF5 Dural, vainabel = DOA Bass release bank).
  assert.equal(F.bankIdFor('zen', 'zen'), null, 'zen UNMAPPED');
  assert.equal(F.bankIdFor('vainabel', 'vainabel'), null, 'vainabel UNMAPPED');
});

test('every wired bank carries stance + walkFwd + light (slice via layer)', async () => {
  await import(join(ROOT, 'tools/anim/node_game_env.mjs'));
  const THREE = await import('three');
  const T = await import(join(ROOT, 'game/js/t3anims.js'));
  for (const bank of ['asuka', 'alisa', 'miguel', 't7_mut', 't7_arb', 't7_ltn', 'roger', 't7_bob']) {
    const clips = await T.loadT3Clips(THREE, bank);
    for (const slot of ['stance', 'walkFwd', 'light'])
      assert.ok(clips && clips[slot], `${bank} ${slot}`);
  }
  // Slice: dragunov bank light + t7_dra stance/walkFwd layer = all three.
  const dra = await T.loadT3Clips(THREE, 'dragunov');
  const own = await T.loadT3Clips(THREE, 't7_dra');
  assert.ok(dra.light && own.stance && own.walkFwd, 'slice stance/walk/light across bank+layer');
  // Row-slot light fills are the bank's own jab rows, gap-fill only.
  assert.deepEqual(T.BANK_ROW_SLOTS, { miguel: { light: 1573 }, roger: { light: 1508 } });
  const mig = await T.loadT3Clips(THREE, 'miguel');
  assert.equal(mig.light.userData.move_row, 1573, 'bruno light = Mt_lp00 row');
  const rog = await T.loadT3Clips(THREE, 'roger');
  assert.equal(rog.light.userData.move_row, 1508, 'menajerii light = Ak_lp00 row');
});

test('graph slot bakes are verbatim own-base clips with provenance', () => {
  const expect = {
    t7_mut: ['t3_neutral.json', 't3_walk_fwd.json', 't3_light.json'],
    t7_arb: ['t3_neutral.json', 't3_walk_fwd.json', 't3_light.json'],
    t7_ltn: ['t3_neutral.json', 't3_walk_fwd.json', 't3_light.json'],
    t7_dra: ['t3_neutral.json', 't3_walk_fwd.json'],
  };
  for (const [bank, files] of Object.entries(expect)) {
    assert.ok(existsSync(join(ROOT, `game/assets/anim/t3/${bank}/skeleton.json`)), `${bank} skeleton`);
    for (const f of files) {
      const clip = read(`game/assets/anim/t3/${bank}/${f}`);
      assert.equal(clip.format, 'wh-anim/1', `${bank}/${f} format`);
      assert.equal(clip.anim_set, 'FIGHT', `${bank}/${f} FIGHT set`);
      assert.ok(clip.source_note && clip.source_note.includes('verbatim'), `${bank}/${f} provenance`);
      assert.ok(Object.keys(clip.rot_xyzw).length >= 20, `${bank}/${f} bones`);
    }
  }
  // Slice's light is NOT baked into t7_dra: it stays the dragunov bank's.
  assert.ok(!existsSync(join(ROOT, 'game/assets/anim/t3/t7_dra/t3_light.json')));
});

test('T7 move/rest-pose bank keys match the bound banks', () => {
  const t = src('game/js/t3anims.js');
  for (const [fid, bank] of Object.entries(OWN_BANKS)) {
    const hits = t.split(`${fid}: { bank: '${bank}'`).length - 1;
    assert.equal(hits, 2, `${fid} T7_REST_POSES + T7_MOVES bank=${bank}`);
  }
});

test('leg-frame correction never rolls T7-data clips', () => {
  const t = src('game/js/t3anims.js');
  assert.ok(t.includes("!t7data && profile && profile.legFrameCorr"),
    'legCorr exempt on t7data (arm-layer precedent)');
});
