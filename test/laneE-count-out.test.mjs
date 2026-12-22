// Lane E: count-out + match-type data gate (2026-12-21).
// Run: node test/laneE-count-out.test.mjs
import assert from 'node:assert';
import { WrestlingMatch } from '../game/js/wrestling-systems.js';
import { MATCH_TYPES, getMatchType, matchTypeOpts, DEFAULT_MATCH_TYPE } from '../game/js/match-rules.js';

const F = (x, hp = 100) => ({ hp, maxHp: 100, state: 'idle', root: { position: { x, z: 0 } } });

// Default is Tekken: no wrestling finish layer at all.
assert.equal(DEFAULT_MATCH_TYPE, 'tekken');
assert.deepEqual(matchTypeOpts('tekken'), {
  matchType: 'tekken', wrestling: false, pin: false,
  submission: false, countOut: false,
});
assert.equal(MATCH_TYPES.length, 6);
assert.equal(getMatchType('nope').id, 'tekken');
// Cage forces its arena and kills count-out; backstage kills count-out.
assert.equal(matchTypeOpts('cage').stage, 'nm-cage');
assert.equal(matchTypeOpts('cage').countOut, false);
assert.equal(matchTypeOpts('wrestling', { ropes: false }).countOut, false);
assert.equal(matchTypeOpts('wrestling', { ropes: true }).countOut, true);

// Count-out: p2 outside the ropes (ringHalf 3.95) for 10 counts.
{
  const evs = [];
  const wm = new WrestlingMatch({ ropeX: 5.2, ringHalf: 3.95, onEvent: (e) => evs.push(e) });
  const p1 = F(0), p2 = F(4.5);
  for (let i = 0; i < 100; i++) wm.tickCountOut(0.1, { p1, p2 });
  assert.equal(wm.countOutWinner, 'p1');
  assert.equal(wm.state, 'over');
  assert.equal(evs.filter((e) => e.type === 'countTick' && e.count >= 1).length, 10);
  const fin = evs.find((e) => e.type === 'countOut');
  assert.equal(fin.loserSide, 'p2'); assert.equal(fin.slot, 'to-record-count-out');
}
// Re-entering resets the count; no finish.
{
  const wm = new WrestlingMatch({ ropeX: 5.2, ringHalf: 3.95 });
  const p1 = F(0), p2 = F(4.5);
  for (let i = 0; i < 50; i++) wm.tickCountOut(0.1, { p1, p2 });
  assert.equal(wm.outside.p2, 5);
  p2.root.position.x = 1;
  wm.tickCountOut(0.1, { p1, p2 });
  assert.equal(wm.outside.p2, 0);
  assert.equal(wm.state, 'idle');
}
// Double count-out = draw.
{
  const wm = new WrestlingMatch({ ropeX: 5.2, ringHalf: 3.95 });
  const p1 = F(-4.5), p2 = F(4.5);
  for (let i = 0; i < 100; i++) wm.tickCountOut(0.1, { p1, p2 });
  assert.equal(wm.countOutWinner, 'draw');
}
// Disabled / backstage (ringHalf = wall) never counts.
{
  const wm = new WrestlingMatch({ ropeX: 2.8, ringHalf: 2.8, countOut: false });
  const p1 = F(0), p2 = F(2.7);
  for (let i = 0; i < 200; i++) wm.tickCountOut(0.1, { p1, p2 });
  assert.equal(wm.state, 'idle'); assert.equal(wm.outside.p2, 0);
}
console.log('LANE-E COUNT-OUT + MATCH-TYPES: ALL PASS');
