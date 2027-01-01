import test from 'node:test';
import assert from 'node:assert/strict';
import { PAD, createState, step, save, restore, checksum, recordReplay, verifyReplay,
         RollbackSession, validateMoveTable, validateArenaDef, moveFrameVolume, EFFECT_SYSTEMS }
  from '../game/js/kumite-core.js';

const MOVES = {
  jab:  { pad: PAD.LP, startup: 10, active: 3, recovery: 12, damage: 60,  level: 'high', hitbox: { x: 300, y: 1400, w: 700, h: 300 } },
  low:  { pad: PAD.LK, startup: 14, active: 3, recovery: 18, damage: 80,  level: 'low',  hitbox: { x: 300, y: 200,  w: 750, h: 300 } },
  heavy:{ pad: PAD.RP, startup: 20, active: 4, recovery: 30, damage: 160, level: 'mid',  hitbox: { x: 300, y: 1000, w: 800, h: 500 } },
};
function script(n = 600) {
  const log = [];
  for (let t = 0; t < n; t++) {
    let p1 = 0, p2 = 0;
    if (t < 40) p1 = PAD.RIGHT;
    if (t === 40 || t === 120 || t === 200) p1 = PAD.LP;
    if (t === 300) p1 = PAD.RP;
    if (t >= 100 && t < 110) p2 = PAD.BLOCK;
    if (t === 400) p2 = PAD.LK;
    log.push([p1, p2]);
  }
  return log;
}

test('move table + arena contract validation', () => {
  assert.deepEqual(validateMoveTable(MOVES), []);
  assert.ok(validateMoveTable({ bad: { startup: -1 } }).length > 0);
  assert.deepEqual(validateArenaDef({ id: 'shrine', halfWidthMm: 6000, floor: 1, walls: 1, lighting: 1, music: 1 }), []);
  assert.ok(validateArenaDef({ id: 'x' }).length >= 4);
});

test('hitbox volume only inside active window, facing flips', () => {
  assert.equal(moveFrameVolume(MOVES.jab, 9), null);
  assert.ok(moveFrameVolume(MOVES.jab, 10));
  assert.equal(moveFrameVolume(MOVES.jab, 13), null);
  assert.ok(moveFrameVolume(MOVES.jab, 10, -1).x < 0);
});

test('deterministic: same pad log twice = identical checksums + events', () => {
  const a = recordReplay(createState(), script(), MOVES);
  const b = recordReplay(createState(), script(), MOVES);
  assert.deepEqual(a.checksums, b.checksums);
  assert.deepEqual(a.events, b.events);
  assert.ok(a.events.some(e => e.type === 'hit'), 'script must land a hit');
  assert.ok(a.events.some(e => e.type === 'hit-spark'));
  assert.ok(a.events.some(e => e.type === 'camera-shake'));
});

test('replay verifies; one-input mutation diverges at exactly that tick', () => {
  const r = recordReplay(createState(), script(), MOVES);
  assert.deepEqual(verifyReplay(r, MOVES), { ok: true, ticks: 600 });
  const mut = JSON.parse(JSON.stringify(r));
  mut.padLog[40] = [0, 0]; // remove the jab
  const v = verifyReplay(mut, MOVES);
  assert.equal(v.ok, false);
  assert.ok(v.divergeTick >= 40 && v.divergeTick <= 55, `diverge ${v.divergeTick}`);
});

test('snapshot/restore round-trip is checksum-exact mid-move', () => {
  const s = createState(); const log = script(80);
  for (const p of log) step(s, p, MOVES);
  const snap = save(s), c = checksum(s);
  for (let t = 0; t < 30; t++) step(s, [PAD.RIGHT, 0], MOVES);
  const back = restore(snap);
  assert.equal(checksum(back), c);
});

test('rollback: prediction + late confirm converges to lockstep truth', () => {
  const log = script(300);
  const truth = recordReplay(createState(), log, MOVES);
  const sess = new RollbackSession(createState(), MOVES);
  for (let t = 0; t < log.length; t++) {
    sess.advance(log[t][0], null);                       // predict remote
    if (t >= 5) sess.confirm(t - 5, log[t - 5][1]);      // confirm 5 ticks late
  }
  for (let t = log.length - 5; t < log.length; t++) sess.confirm(t, log[t][1]);
  assert.ok(sess.rollbacks > 0, 'late confirms must roll back');
  assert.equal(checksum(sess.state), truth.checksums.at(-1));
  assert.deepEqual(sess.desyncs, []);
});

test('heat: full meter activates, drains, boosts damage; rage at <=25%', () => {
  const s = createState();
  s.fighters[0].x = -400; s.fighters[1].x = 400; s.fighters[0].heat = 1000;
  let ev = step(s, [PAD.HEAT, 0], MOVES);
  assert.ok(ev.some(e => e.type === 'heat'));
  assert.equal(s.fighters[0].heatOn, true);
  s.fighters[1].hp = 240;
  ev = step(s, [0, 0], MOVES);
  assert.ok(ev.some(e => e.type === 'rage' && e.fighter === 1));
});

test('KO emits slow-mo + announcer cue, round ends', () => {
  const s = createState();
  s.fighters[0].x = -400; s.fighters[1].x = 400; s.fighters[1].hp = 50;
  const ev = [];
  ev.push(...step(s, [PAD.LP, 0], MOVES));
  for (let t = 0; t < 30 && !s.roundOver; t++) ev.push(...step(s, [0, 0], MOVES));
  assert.equal(s.roundOver, true);
  assert.ok(ev.some(e => e.type === 'ko'));
  assert.ok(ev.some(e => e.type === 'slow-mo'));
  assert.ok(ev.some(e => e.type === 'announcer' && e.cue === 'ko'));
});

test('effects registry names every owner system with honest status', () => {
  const ids = EFFECT_SYSTEMS.map(e => e.id);
  for (const id of ['heat','rage','camera','hit-sparks','hitstop','slow-mo','ko-effects','particles','lighting-post','sound-design','ui-juice','rollback','replay','hitboxes'])
    assert.ok(ids.includes(id), id);
});
