// node --test game/tests/doa-aki-defjam-koc2.test.mjs
// — Muse Cape (doa-aki-defjam-koc2 lane)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  doaHoldClass, doaHoldBeats, doaTriangleWinner, akiSlot, defjamKit,
  koc2Clip, fireProSimPick, fireProPartScale, fireProValidateParts,
  fireProValidateForgedMove, fireProRing,
} from '../js/doa-aki-defjam-koc2-systems.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const reg = JSON.parse(readFileSync(
  join(root, 'game/data/doa-aki-defjam-koc2-registry.json'), 'utf8'));

test('DOA hold triangle', () => {
  assert.equal(doaHoldClass('8H'), 'high');
  assert.equal(doaHoldClass('4H'), 'mid-punch');
  assert.equal(doaHoldClass('6H'), 'mid-kick');
  assert.equal(doaHoldClass('2H'), 'low');
  assert.equal(doaHoldBeats('mid-kick', 'mid-kick'), true);
  assert.equal(doaHoldBeats('mid-kick', 'mid-punch'), false);
  assert.equal(doaTriangleWinner('hold', 'strike'), 'hold');
  assert.equal(doaTriangleWinner('throw', 'hold'), 'throw');
  assert.equal(doaTriangleWinner('strike', 'throw'), 'strike');
});

test('DOA bank denominators sum to held rows', () => {
  const d = reg.doa_bank;
  assert.equal(d.bank_rows, 146);
  assert.equal(d.holds + d.strikes_classified + d.throws + d.unclassified,
               d.bank_rows);
});

test('DOA6 stance clips are valid wh-anim/1 with ordered pose', () => {
  const dir = join(root, 'game/assets/anim/doa6-wh');
  const files = readdirSync(dir).filter((f) => f.endsWith('_stance.json'));
  assert.equal(files.length, reg.doa6.stance_retargeted_wh);
  assert.ok(files.length >= 18);
  for (const f of files) {
    const clip = JSON.parse(readFileSync(join(dir, f), 'utf8'));
    assert.equal(clip.format, 'wh-anim/1');
    assert.equal(clip.bones.length, 22);
    assert.ok(clip.pose_sanity_midframe.ordered, f);
    for (const b of clip.bones) {
      assert.equal(clip.rot_xyzw[b].length, clip.root_t.length, `${f}:${b}`);
      const q = clip.rot_xyzw[b][0];
      assert.ok(Math.abs(Math.hypot(...q) - 1) < 0.01, `${f}:${b} quat norm`);
    }
  }
});

test('AKI grammar + identity denominators', () => {
  assert.equal(akiSlot({ position: 'front', strength: 'strong' }),
               'front-strong-grapple');
  assert.equal(akiSlot({ position: 'ground' }), 'ground-grapple');
  const a = reg.aki_no_mercy;
  assert.equal(a.rows_identity_resolved_by_fid + a.rows_unresolved_anim_pool,
               a.bank_rows);
  assert.ok(a.wrestler_identities_from_held_taunt_names > 40);
});

test('Def Jam kits wired, clips honestly null', () => {
  for (const style of ['STF', 'MAR', 'WRE', 'SUB', 'KIC']) {
    const kit = defjamKit(reg, style);
    assert.ok(kit.fighters > 0, style);
    assert.equal(kit.playable, false);
  }
  assert.equal(reg.defjam.playable_clips, 0);
  assert.match(reg.defjam.blocker, /0 \.orl\/\.ord/);
});

test('KOC2 index lookup', () => {
  assert.equal(reg.koc2.converted_clip_files_in_repo, 5090);
  const first = Object.keys(reg.koc2.moves)[0];
  assert.ok(koc2Clip(reg, first, 'P1').path.endsWith('.json'));
  assert.equal(koc2Clip(reg, 'no-such-move'), null);
});

test('Fire Pro F4 sim: priority chain + logic table', () => {
  const priority = [{ trigger: 'jab', followUp: 'lariat',
                      pct: { sml: 0, med: 100, lrg: 100 } }];
  assert.deepEqual(
    fireProSimPick({ priority, lastLanded: 'jab', rng: () => 0.5 }),
    { move: 'lariat', via: 'priority' });
  assert.equal(
    fireProSimPick({ priority, lastLanded: 'jab', phase: 'sml',
                     logic: { standing: { chop: 1 } }, rng: () => 0.5 }).move,
    'chop');
  assert.equal(fireProSimPick({ logic: {}, rng: () => 0 }).move, null);
});

test('Fire Pro F10/F11/F13 validators', () => {
  assert.equal(fireProPartScale(150), 1.5);
  assert.equal(fireProPartScale(999), 2);
  assert.equal(fireProValidateParts([{ id: 'mask', scalePct: 250 }]).ok, false);
  assert.equal(fireProValidateParts([{ id: 'mask', scalePct: 120 }]).ok, true);
  assert.equal(fireProValidateForgedMove({
    name: 'Forge Suplex',
    segments: [{ position: 'front-grapple', clipRef: 'aki:nm_german', frames: 60 }],
  }).ok, true);
  assert.equal(fireProValidateForgedMove({ name: 'x', segments: [] }).ok, false);
  assert.equal(fireProRing({ mat: 'a', ropes: 'b', apron: 'c', posts: 'd',
                             turnbuckles: 'e', entrance: ['walk'] }).ok, true);
  assert.deepEqual(fireProRing({ mat: 'a' }).missing,
                   ['ropes', 'apron', 'posts', 'turnbuckles']);
});
