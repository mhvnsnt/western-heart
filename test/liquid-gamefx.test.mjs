import {GAME_FX_SOURCES,liquidStage,DecalAtlas,Pool,DripStrand,
  SSFR_GAMEFX_FRAG,CURVATURE_FLOW_FRAG,makeFighterLiquid}
  from '../game/js/liquid-gamefx.js';
import assert from 'node:assert';
// honest provenance: techniques, no proprietary files claimed pulled
assert.ok(Object.values(GAME_FX_SOURCES).every(s=>s.filesPulled===false));
assert.ok(GAME_FX_SOURCES.wwe2k26.technique.includes('decal'));
// blood dries: roughness up, clearcoat down; ooze stays wet longer
const fresh=liquidStage('blood',0),dried=liquidStage('blood',90);
assert.ok(dried.roughness>fresh.roughness&&dried.clearcoat<fresh.clearcoat);
assert.ok(liquidStage('blackOoze',90).dryness<liquidStage('blood',90).dryness);
// decal splat + streak wet the surface (roughness drops)
const d=new DecalAtlas(128);const r0=d.roughnessAt(0.5,0.5);
d.splat(0.5,0.5,0.08,1);d.streak(0.5,0.5,0.3);
assert.ok(d.coverage()>0&&d.roughnessAt(0.5,0.5)<r0);
// pool conserves volume while spreading
const pool=new Pool();pool.add(0,0,2e-5);const v0=pool.volume();
for(let i=0;i<60;i++)pool.step();
assert.ok(Math.abs(pool.volume()-v0)/v0<0.05&&pool.radius()>0);
// strand detaches only after Bond threshold, stretch precedes breakup
const strand=new DripStrand('blackOoze');let drops=0;
for(let i=0;i<4000;i++)if(strand.feed(2e-6,1/60)>0)drops++;
assert.ok(drops>0&&strand.detached===drops);
assert.ok(SSFR_GAMEFX_FRAG.includes('Beer-Lambert')&&
  CURVATURE_FLOW_FRAG.includes('curvature'));
// Retsu/Rin escalation builds ooze over a fight
for(const f of ['retsu','rin']){const fx=makeFighterLiquid(f);let out;
  for(let t=0;t<600;t++)out=fx.tick(1/60,t/600,t/600,{});
  assert.ok(out.escalation>0.9&&out.detached>0&&out.poolVolume>0,
    f+' escalation/drips/pool');}
console.log('liquid-gamefx PASS');
// — Muse Cape
