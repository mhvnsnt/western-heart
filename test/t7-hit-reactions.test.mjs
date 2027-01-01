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

test('in the fight: a real T7 move picks its own reaction per situation (fighter.js _pickT7Reaction)', async () => {
  const { dirname, join } = await import('node:path');
  const { fileURLToPath } = await import('node:url');
  const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
  await import(join(ROOT, 'tools/anim/node_game_env.mjs'));
  const THREE = await import('three');
  const T = await import(join(ROOT, 'game/js/t3anims.js'));
  const F = await import(join(ROOT, 'game/js/fighter.js'));
  const save = console.log; console.log = () => {};
  await T.ensureT7Moves('dio', THREE);
  console.log = save;
  T.setT7HitReactions(IDX);
  const bank = T.T7_MOVES.dio.bank;
  const atk = { char: { id: 'dio' }, _t3: { bank }, root: { position: { x: 1, z: 0 } } };
  const def = Object.create(F.Fighter.prototype);
  def.root = { position: { x: 0, z: 0 } }; def.facing = 1;
  const move = { moveKey: '4~t7.akuma', input: '4' };
  const S = SRC.fighters.dio.moves['4~t7.akuma'].slots;
  const pick = (o) => def._pickT7Reaction(move, atk, o);
  assert.deepEqual(pick({}).chain, S.front); assert.equal(pick({}).situation, 'front');
  if (S.block) { assert.equal(pick({ guarded: true }).situation, 'block'); assert.equal(pick({ guarded: true }).code, 0x23); }
  if (S.counter) assert.deepEqual(pick({ counter: true }).chain, S.counter);
  if (S.crouch) assert.deepEqual(pick({ crouch: true }).chain, S.crouch);
  atk.root.position.x = -1;                       // attacker behind the defender
  assert.equal(pick({}).situation, S.back ? 'back' : 'front');
  atk.root.position = { x: 0, z: 2 };             // attacker at a side
  assert.ok(['left', 'right', 'front'].includes(pick({}).situation));
  // Side convention, settled from the data (2026-12-14, docs/anim/T7-SIDE-HITS-2026-12-14.md): over every move,
  // the 'left' slot's reaction drives the chest toward the defender's own RIGHT in 74% of moves (hips 75%), so
  // 'left' = struck from the defender's left. Models face +Z with their left at +X (glTF); the fight turns them by
  // lean.rotation.y = facing * PI/2, which puts the model's left at world z = -facing. So an attacker at
  // z * facing < 0 stands on the defender's left.
  for (const f of [1, -1]) {
    def.facing = f;
    const leftZ = -Math.sin(f * Math.PI / 2);     // model +X (its left) rotated by facing * PI/2 about Y
    assert.equal(Math.sign(leftZ), -f);
    atk.root.position = { x: 0, z: 2 * Math.sign(leftZ) };
    if (S.left) assert.equal(pick({}).situation, 'left', `facing ${f}: attacker on the defender's left`);
    atk.root.position = { x: 0, z: -2 * Math.sign(leftZ) };
    if (S.right) assert.equal(pick({}).situation, 'right', `facing ${f}: attacker on the defender's right`);
  }
  def.facing = 1;
  assert.equal(def._pickT7Reaction({ moveKey: 'not-a-t7-move' }, atk, {}), null);
  // _pickReaction: a t3row that resolves to no T3 row falls through to the move's own T7 reaction.
  atk.root.position = { x: 1, z: 0 };
  const saveR = globalThis.WH_T3_REACTIONS;
  globalThis.WH_T3_REACTIONS = { banks: {}, common_rows: {} };
  try {
    const r = def._pickReaction({ ...move, t3row: 'no-such-row' }, atk, {});
    assert.ok(r && r.t7, 'unresolved t3row falls through to the T7 reaction');
    assert.deepEqual(r.chain, S.front);
  } finally { globalThis.WH_T3_REACTIONS = saveR; }
  T.setT7HitReactions(null);
});
