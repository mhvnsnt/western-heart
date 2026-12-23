import test from 'node:test';
import assert from 'node:assert/strict';
import { KumiteBridge, padFromLive, KUMITE_MOVES } from '../game/js/kumite-bridge.js';
import { PAD, validateMoveTable } from '../game/js/kumite-core.js';
import { ParticleSystem } from '../game/js/gpu-particles.js';

/* Scripted Pantera vs Tobi live round (snapshots as game.js sends):
   close distance, jab/heavy/low exchanges, Soul Urge (Heat) on,
   Tobi drops through Rage (<=25%) to KO. */
function round() {
  const frames = [];
  let p1hp = 1000, p2hp = 1000;
  for (let t = 0; t < 420; t++) {
    const closing = t < 40;
    const x1 = closing ? -1.5 + t * 0.025 : -0.5;
    const x2 = closing ? 1.5 - t * 0.025 : 0.5;
    let s1 = 'idle', a1 = null, s2 = 'idle', a2 = null, block2 = false;
    if ([50, 110, 170, 230].includes(t)) { s1 = 'attack'; a1 = 'jab'; }
    if (t === 290) { s1 = 'attack'; a1 = 'heavy'; }
    if (t === 350) { s1 = 'attack'; a1 = 'kick-low'; }
    if (t === 80) { s2 = 'attack'; a2 = 'jab'; }
    if (t >= 105 && t < 125) block2 = true;
    if (t === 62 || t === 122 || t === 182 || t === 242) p2hp -= 180;
    if (t === 92) p1hp -= 120;
    if (t === 312) p2hp -= 160;
    if (t === 362) p2hp = 0;
    frames.push([
      { x: x1, y: 0, z: 0, hp: p1hp, maxHp: 1000, state: s1, attackName: a1,
        vx: closing ? 1.5 : 0, urgeOn: t >= 200, blocking: false },
      { x: x2, y: 0, z: 0, hp: Math.max(0, p2hp), maxHp: 1000, state: s2, attackName: a2,
        vx: closing ? -1.5 : 0, urgeOn: false, blocking: block2 },
    ]);
  }
  return frames;
}
function consumers() {
  const calls = [];
  return { calls,
    hitfx: { spawn: (type, x, y, z, o) => calls.push(['hitfx', type]), _flash: () => calls.push(['hitfx', 'flash']) },
    camera: { shake: () => calls.push(['camera', 'shake']),
              fovPunch: () => calls.push(['camera', 'fovPunch']) },
    particles: new ParticleSystem(512),
    announcer: { trigger: (cue, o) => calls.push(['announcer', cue, o]) },
    onSlowMo: (f, s) => calls.push(['slow-mo', f, s]),
  };
}

test('move table valid; pad derivation edges', () => {
  assert.deepEqual(validateMoveTable(KUMITE_MOVES), []);
  const idle = { state: 'idle', vx: 0 };
  assert.equal(padFromLive({ state: 'attack', attackName: 'jab', vx: 0 }, idle), PAD.LP);
  assert.equal(padFromLive({ state: 'attack', attackName: 'kick-low', vx: 0 }, idle), PAD.LK);
  assert.equal(padFromLive({ state: 'idle', vx: 1, blocking: true, urgeOn: true }, idle),
    PAD.RIGHT | PAD.BLOCK | PAD.HEAT);
  assert.equal(padFromLive({ state: 'attack', attackName: 'jab', vx: 0 },
    { state: 'attack', attackName: 'jab', vx: 0 }), 0, 'no re-edge while attacking');
});

test('shadow: Pantera vs Tobi side-by-side checksums verify, announcer recorded not doubled', () => {
  const c = consumers();
  const b = new KumiteBridge({ mode: 'shadow', consumers: c });
  b.resetRound({ p1Name: 'pantera', p2Name: 'tobi' });
  for (const live of round()) b.tick(live);
  const s = b.summary();
  assert.equal(s.ticks, 420);
  assert.deepEqual(s.verify, { ok: true, ticks: 420 });
  assert.equal(s.winner, 0);
  assert.ok(s.eventCounts.hit >= 3, JSON.stringify(s.eventCounts));
  assert.ok(s.eventCounts.heat >= 1, 'Soul Urge -> Heat event');
  assert.ok(s.eventCounts.rage >= 1, 'rage at <=25%');
  assert.ok(s.eventCounts.ko >= 1 && s.eventCounts['slow-mo'] >= 1);
  assert.ok(s.eventCounts['hit-spark'] >= 1 && s.eventCounts['camera-shake'] >= 1);
  assert.equal(c.calls.filter(x => x[0] === 'announcer').length, 0,
    'shadow must not double-fire announcer (chain DEFAULT live path owns it)');
  assert.ok(c.calls.some(x => x[0] === 'hitfx' && x[1] === 'surge'),
    'heat/rage surge presentation fires in shadow');
  assert.ok(c.particles.liveCount() >= 0 && s.consumerCounts['gpu-particles:fired'] >= 1);
  assert.ok(s.consumerCounts['announcer:recorded'] >= 1);
  assert.ok(s.consumerCounts['camera:recorded'] >= 1);
});

test('fx: every consumer live-fires incl announcer ko + slow-mo + fov punch', () => {
  const c = consumers();
  const b = new KumiteBridge({ mode: 'fx', consumers: c });
  b.resetRound({ p1Name: 'pantera', p2Name: 'tobi' });
  for (const live of round()) b.tick(live);
  const s = b.summary();
  assert.deepEqual(s.verify, { ok: true, ticks: 420 });
  for (const k of ['hitfx:fired', 'camera:fired', 'gpu-particles:fired',
                   'announcer:fired', 'slow-mo:fired'])
    assert.ok(s.consumerCounts[k] >= 1, `${k} ${JSON.stringify(s.consumerCounts)}`);
  assert.ok(c.calls.some(x => x[0] === 'announcer' && x[1] === 'ko' && x[2].priority === 100));
  assert.ok(c.calls.some(x => x[0] === 'camera' && x[1] === 'fovPunch'));
  assert.ok(c.calls.some(x => x[0] === 'slow-mo' && x[1] === 90 && x[2] === 0.25));
  assert.ok(c.particles.count > 0, 'gpu-particles bursts spawned');
});

test('determinism: same live round twice = identical checksums; mutation diverges', () => {
  const run = (frames) => {
    const b = new KumiteBridge({ mode: 'shadow', consumers: {} });
    b.resetRound({ p1Name: 'pantera', p2Name: 'tobi' });
    for (const live of frames) b.tick(live);
    return b;
  };
  const a = run(round()), b = run(round());
  assert.deepEqual(a.checksums, b.checksums);
  const mut = round(); mut[50] = [{ ...mut[50][0], state: 'idle', attackName: null }, mut[50][1]];
  assert.notDeepEqual(run(mut).checksums, a.checksums);
});
