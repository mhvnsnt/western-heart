// Def Jam converter + Urban Reign unmapped-motion wiring (2026-12-23).
// Denominators are exact: UR roster bf 25 fighters / 944 motions /
// 318 inputs before -> 526 after (+208 motdatName-proven wired);
// 461 unproven clips remain blocked (never invented).
// Def Jam: WAZA 826+256 rows, 142 fighters, 130 combo chains.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const reg = read('../docs/data-sweep/ur-unmapped-registry.json');
const waza = read('../game/assets/defjam/defjam-waza.json');
const fighters = read('../game/assets/defjam/defjam-fighters.json');
const combs = read('../game/assets/defjam/defjam-combs.json');
const motion = read('../game/assets/defjam/defjam-motion-index.json');
const idx = read('../game/assets/movesets/index.json');

test('UR registry totals: 26 files, 238 proven wired, 471 unproven blocked', () => {
  assert.equal(reg.totals.fighters, 26);
  assert.equal(reg.totals.motions, 995);
  assert.equal(reg.totals.inputs_before, 329);
  assert.equal(reg.totals.unmapped_before, 709);
  assert.equal(reg.totals.wired_now, 238);
  assert.equal(reg.totals.unproven_blocked, 471);
  assert.equal(reg.totals.inputs_after, 567);
  // Roster denominator (excludes dup bf-bannon): the 669 unmapped.
  const roster = Object.entries(reg.fighters).filter(([k]) => k !== 'bf-bannon');
  assert.equal(roster.length, 25);
  assert.equal(roster.reduce((a, [, v]) => a + v.unmapped_before, 0), 669);
  assert.equal(roster.reduce((a, [, v]) => a + v.wired_now.length, 0), 208);
  assert.equal(roster.reduce((a, [, v]) => a + v.blocked_unproven.length, 0), 461);
});

test('every wired UR move is name-proven, unique, and index-synced', () => {
  const dir = new URL('../game/assets/movesets/', import.meta.url);
  for (const f of readdirSync(dir).filter((x) => x.startsWith('bf-'))) {
    const d = JSON.parse(readFileSync(new URL(f, dir), 'utf8'));
    assert.equal(idx.fighters[d.fighter].moves, Object.keys(d.moves).length, d.fighter);
    const refs = Object.values(d.moves).map((m) => m.anim_ref).filter((r) => r?.startsWith('ur:'));
    assert.equal(new Set(refs).size, refs.length, `${d.fighter} duplicate anim_ref`);
    for (const m of Object.values(d.moves)) {
      if (m.set === 'UR-MAPPED') {
        assert.ok(m.ur_map?.nameProof, `${d.fighter} ${m.input} lacks name proof`);
        assert.equal(m.estimated, true, `${d.fighter} ${m.input} estimates unmarked`);
        assert.equal(m.donor_move, m.name.match(/ (\S+) \(UR /)?.[1] ?? m.donor_move);
      }
    }
  }
});

test('Def Jam WAZA databases parsed with exact structure', () => {
  assert.deepEqual(waza.databases.map((d) => d.rows), [826, 256]);
  assert.deepEqual(waza.databases.map((d) => d.named_rows), [746, 101]);
  assert.deepEqual(waza.fzui.map((f) => f.rows), [2088, 873]);
  assert.equal(waza.tail_undecoded_bytes, 121264);
  for (const db of waza.databases) {
    assert.equal(db.records.length, db.rows);
    assert.ok(db.records.every((r) => /^[0-9a-f]{64}$/.test(r.raw_hex)));
  }
  assert.equal(waza.databases[0].records[54].name, "SMOKIN' JAB");
});

test('Def Jam fighters/combs/motion wired with honest unresolved counts', () => {
  assert.equal(fighters.count, 142);
  assert.equal(fighters.distinct_models, 79);
  assert.equal(combs.chains, 130);
  assert.equal(combs.skill_ids_resolved_db1, 36);
  assert.equal(combs.skill_ids_unresolved.length, 20);
  assert.deepEqual(motion.counts, { wres: 423, blazin: 329, base00: 3 });
  assert.deepEqual(motion.by_extension.wres, { mnl: 141, ord: 141, orl: 141 });
});
// — Muse Cape
