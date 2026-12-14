// Real T7 hit reactions (2026-12-14). Data: game/assets/anim/t7/hit-reactions.json (tools/anim/t7_hit_reactions.py,
// decoded from the attacker's own motbin) and the shared clip pack game/assets/anim/t7/hit-reactions/
// (tools/anim/t7_hit_reaction_pack.py, clips copied from already-baked graph-clips banks, never substituted).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { setT7HitReactions, t7HitReactionChain, T7_HR_SLOTS } from '../game/js/t3anims.js';

const T7 = new URL('../game/assets/anim/t7/', import.meta.url);
const SRC = JSON.parse(readFileSync(new URL('hit-reactions.json', T7), 'utf8'));
const IDX = JSON.parse(readFileSync(new URL('hit-reactions/index.json', T7), 'utf8'));

test('decoded reactions cover the T7 move packs (only a few moves without a reaction list)', () => {
  assert.equal(SRC.format, 'wh-t7-hit-reactions/1');
  assert.ok(SRC.stats.with_reactions / SRC.stats.moves > 0.99, JSON.stringify(SRC.stats));
});

test('every packed chain points at a clip that is in a shard, and every clip keeps its own skeleton dir', () => {
  assert.equal(IDX.format, 'wh-t7-hit-reaction-pack/1');
  assert.deepEqual(IDX.slots, T7_HR_SLOTS);
  const inShard = new Set(IDX.shards.flatMap((s) => s.clips));
  for (const ch of IDX.chains) for (const k of ch) assert.ok(inShard.has(k), k);
  for (const [k, e] of Object.entries(IDX.clips)) {
    assert.ok(existsSync(new URL('../game/' + e.dir + 'skeleton.json', import.meta.url)), k + ' ' + e.dir);
  }
  for (const m of IDX.missing) assert.ok(!inShard.has(m), m);
});

test('the pack table matches the decoded source chain for chains whose clips are all packed', () => {
  const inShard = new Set(IDX.shards.flatMap((s) => s.clips));
  let checked = 0;
  for (const [fid, rows] of Object.entries(IDX.table)) {
    for (const [mk, row] of Object.entries(rows)) {
      row.forEach((ci, i) => {
        if (ci < 0) return;
        const src = SRC.fighters[fid].moves[mk].slots[T7_HR_SLOTS[i]];
        const want = src.map((c) => (c.startsWith('common_') ? c : SRC.fighters[fid].dir.split('/').filter(Boolean).pop() + '/' + c));
        const got = IDX.chains[ci];
        assert.deepEqual(got, want.slice(0, got.length), `${fid} ${mk} ${T7_HR_SLOTS[i]}`);
        assert.ok(got.length === want.length || !inShard.has(want[got.length]), `${fid} ${mk} chain cut early`);
        checked++;
      });
    }
  }
  assert.ok(checked > 3000, String(checked));
});

test("lookup: Dio's 4 (Akuma) front hit is the T7 face-hit clip common_750; no block chain is invented", () => {
  setT7HitReactions(IDX);
  assert.equal(SRC.fighters.dio.moves['4~t7.akuma'].slots.front[0], 'common_750');
  assert.deepEqual(t7HitReactionChain('dio', '4~t7.akuma', 'front'), ['common_750']);
  const blk = SRC.fighters.dio.moves['4~t7.akuma'].slots.block;
  const got = t7HitReactionChain('dio', '4~t7.akuma', 'block');
  assert.ok(got === null || (blk && got[0] === blk[0]));
  assert.equal(t7HitReactionChain('dio', 'no-such-move', 'front'), null);
  assert.equal(t7HitReactionChain('dio', '4~t7.akuma', 'nonsense'), null);
  setT7HitReactions(null);
});
