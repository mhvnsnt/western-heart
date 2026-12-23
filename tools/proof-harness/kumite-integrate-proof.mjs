/* Kumite integration proof harness (2026-12-22): drives one scripted
   Pantera vs Tobi live round through KumiteBridge in shadow + fx,
   prints/writes the summary JSON the proof README/video are cut from.
   Consumers are recording adapters + the real gpu-particles
   ParticleSystem; announcer is a recording adapter because the real
   director plays through voice.js (browser) — chain DEFAULT untouched.
   Run: node tools/proof-harness/kumite-integrate-proof.mjs [out.json] */
import { writeFileSync } from 'node:fs';
import { KumiteBridge } from '../../game/js/kumite-bridge.js';
import { ParticleSystem } from '../../game/js/gpu-particles.js';

export function scriptedRound() {
  const frames = [];
  let p1hp = 1000, p2hp = 1000;
  for (let t = 0; t < 420; t++) {
    const closing = t < 40;
    let s1 = 'idle', a1 = null, s2 = 'idle', a2 = null, block2 = false;
    if ([50, 110, 170, 230].includes(t)) { s1 = 'attack'; a1 = 'jab'; }
    if (t === 290) { s1 = 'attack'; a1 = 'heavy'; }
    if (t === 350) { s1 = 'attack'; a1 = 'kick-low'; }
    if (t === 80) { s2 = 'attack'; a2 = 'jab'; }
    if (t >= 105 && t < 125) block2 = true;
    if ([62, 122, 182, 242].includes(t)) p2hp -= 180;
    if (t === 92) p1hp -= 120;
    if (t === 312) p2hp -= 160;
    if (t === 362) p2hp = 0;
    frames.push([
      { x: closing ? -1.5 + t * 0.025 : -0.5, y: 0, z: 0, hp: p1hp, maxHp: 1000,
        state: s1, attackName: a1, vx: closing ? 1.5 : 0, urgeOn: t >= 200, blocking: false },
      { x: closing ? 1.5 - t * 0.025 : 0.5, y: 0, z: 0, hp: Math.max(0, p2hp), maxHp: 1000,
        state: s2, attackName: a2, vx: closing ? -1.5 : 0, urgeOn: false, blocking: block2 },
    ]);
  }
  return frames;
}

function run(mode) {
  const calls = [];
  const particles = new ParticleSystem(512);
  const bridge = new KumiteBridge({ mode, consumers: {
    hitfx: { spawn: (type) => calls.push(['hitfx', type]), _flash: () => calls.push(['hitfx', 'flash']) },
    camera: { shake: () => calls.push(['camera', 'shake']),
              fovPunch: () => calls.push(['camera', 'fovPunch']) },
    particles,
    announcer: { trigger: (cue, o) => calls.push(['announcer', cue, o]) },
    onSlowMo: (f, s) => calls.push(['slow-mo', f, s]),
  } });
  bridge.resetRound({ p1Name: 'pantera', p2Name: 'tobi' });
  const ticks = scriptedRound().map((live) => {
    const r = bridge.tick(live);
    particles.update(1 / 60);
    return { tick: r.tick, checksum: r.checksum, pads: r.pads,
             events: r.events.map(e => e.type),
             hp: [live[0].hp, live[1].hp], x: [live[0].x, live[1].x],
             heatOn: bridge.state.fighters[0].heatOn,
             rage: bridge.state.fighters.map(f => f.rage),
             particlesLive: particles.liveCount() };
  });
  return { summary: bridge.summary(), calls, ticks };
}

const out = { shadow: run('shadow'), fx: run('fx') };
const slim = { shadow: out.shadow.summary, fx: out.fx.summary,
               fxCalls: out.fx.calls, ticks: out.fx.ticks };
console.log(JSON.stringify({ shadow: slim.shadow, fx: slim.fx }, null, 1));
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(slim, null, 1));
