import {LIQUID_HQ,LiquidSimHQ,loadBakedLiquid,WGSL_DFSPH,SSFR_HQ_FRAG} from '../game/js/liquid-hq.js';
import assert from 'node:assert';
assert.equal(LIQUID_HQ.blackOoze.viscosityPaS,8.0);
assert.ok(WGSL_DFSPH.includes('@compute')&&SSFR_HQ_FRAG.includes('ggx'));
const sim=new LiquidSimHQ('blackOoze',512);
for(let i=0;i<60;i++)sim.emit(0,1.5,0);
for(let s=0;s<30;s++)sim.step(1/240,0);
assert.ok(sim.n===60&&[...sim.pos.subarray(0,180)].every(Number.isFinite));
assert.throws(()=>loadBakedLiquid({format:'obj'}));
assert.equal(loadBakedLiquid({format:'vat',preset:'blood',frames:24}).preset.density,1060);
console.log('liquid-hq PASS');
// — Muse Cape
