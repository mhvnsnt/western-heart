import{LIQUIDS,LiquidSim,SHADERS}from'../game/js/liquid-library.js';
import assert from'node:assert';
assert.equal(Object.keys(LIQUIDS).length,8);
for(const[k,v]of Object.entries(LIQUIDS)){assert(v.density>0&&v.viscosity>0&&v.ior>1,k);}
assert(LIQUIDS.blackOoze.viscosity>LIQUIDS.water.viscosity*1000);
const s=new LiquidSim('blackOoze');for(let i=0;i<50;i++)s.emit(0,1,0);
for(let i=0;i<60;i++)s.step(1/60,0);
assert(s.pos.every(p=>p.every(Number.isFinite)&&p[1]>=0));
assert(SHADERS.ssfrComposite.includes('fres')&&SHADERS.metaball.includes('smin'));
console.log('liquid-library 8 presets, PBF step finite, shaders present PASS');
// — Muse Cape
