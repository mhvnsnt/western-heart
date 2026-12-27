import assert from 'node:assert';
import { impactEnergy, createInfernoState, infernoImpact, infernoStep,
  segmentFlameHeight, flameVisualParams, flameThrowBreak, infernoOutcome } from '../game/js/inferno-fire.js';

const jab = { damage: 5, speed: 2 };
const heavy = { damage: 18, speed: 4 };
const launcherFall = { damage: 22, speed: 6, fallHeight: 2.2 };
const diveWall = { damage: 30, speed: 9, fallHeight: 3, wallSplat: true };

// Owner rule: bigger impact = bigger flame, smaller = smaller, strictly ordered
const es = [jab, heavy, launcherFall, diveWall].map(impactEnergy);
assert.ok(es[0] < es[1] && es[1] < es[2] && es[2] < es[3], `energy order ${es}`);
assert.ok(es[0] < 6 && es[3] > 40, `jab small, dive huge: ${es}`);
// No single move instantly maxes heat (kills literal finisher=100)
let s = infernoImpact(createInfernoState(), diveWall, 0);
assert.ok(s.heat < 25, `one dive heat ${s.heat}`);

// Burst: local segment spikes taller than far segment; spike rises then settles
let peak = 0, cur = s;
for (let i = 0; i < 90; i++) { cur = infernoStep(cur, 1 / 60); peak = Math.max(peak, segmentFlameHeight(cur, 0)); }
assert.ok(peak > segmentFlameHeight(cur, 8) + 0.4, `local spike peak ${peak}`);
assert.ok(segmentFlameHeight(cur, 0) < peak, 'burst settles, not permanent');
const jabState = (() => { let a = infernoImpact(createInfernoState(), jab, 0); let p = 0;
  for (let i = 0; i < 90; i++) { a = infernoStep(a, 1 / 60); p = Math.max(p, segmentFlameHeight(a, 0)); } return p; })();
assert.ok(jabState < peak - 0.5, `jab flame ${jabState} << dive flame ${peak}`);

// Heat decays unfed; sustained big offense reaches hazard gates
let hot = createInfernoState();
for (let i = 0; i < 14; i++) hot = infernoImpact(hot, diveWall, i % 16);
assert.ok(hot.heat >= 62, `sustained heat ${hot.heat}`);
let cooled = hot; for (let i = 0; i < 60 * 20; i++) cooled = infernoStep(cooled, 1 / 60);
assert.ok(cooled.heat < hot.heat - 30, `cools ${hot.heat} -> ${cooled.heat}`);

// Visual params scale with height (visual == gameplay truth)
const low = flameVisualParams(createInfernoState(), 0), high = flameVisualParams(hot, 0);
assert.ok(high.particleRate > low.particleRate * 2 && high.lightIntensity > low.lightIntensity
  && high.sparkRate > low.sparkRate && high.coreWhite > low.coreWhite, 'visual scales');

// Tekken throw-break + outcome gates
assert.ok(flameThrowBreak('2', 'fwd') && flameThrowBreak('1', 'back') && !flameThrowBreak('1', 'fwd'));
assert.equal(infernoOutcome(hot, { segment: 0, thrownThrough: true }).kind,
  segmentFlameHeight(hot, 0) >= 2.15 ? 'hazard-ko' : 'none');
assert.equal(infernoOutcome(hot, { thrownThrough: true, throwBroken: true, distToFlame: 5 }).kind, 'none');
assert.equal(infernoOutcome(createInfernoState(), { thrownThrough: true }).kind, 'none'); // cold fire never KOs
assert.equal(infernoOutcome(hot, { distToFlame: 0.5 }).kind, 'burn');
console.log('inferno-fire-dec27: all pass', JSON.stringify({ energies: es.map((e) => +e.toFixed(1)), jabPeak: +jabState.toFixed(2), divePeak: +peak.toFixed(2), hotHeat: +hot.heat.toFixed(1) }));
