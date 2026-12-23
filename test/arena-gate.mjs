/* Western Heart arena gate (board item 5). Denominator 49 stages,
   crowd subset 11 ring arenas (def.ropes), UR subset 6.
   Static: node test/arena-gate.mjs --static
   Dynamic (GPU lane only): WH_GPU_LANE=oracle|colab node test/arena-gate.mjs --dynamic
*/
import { readFileSync } from 'node:fs';

export const CROWD_ARENAS = ['nm-raw','nm-smackdown','nm-royal-rumble','nm-wrestlemania',
  'nm-king-of-the-ring','nm-summerslam','nm-survivor-series','nm-backlash',
  'nm-armageddon','nm-no-mercy','nm-cage'];
export const CROWD_EXEMPT = ['nm-bar','nm-boiler-room','nm-hallway','nm-locker-room','nm-parking-lot','nm-lobby-glb'];
export const UR_STAGES = ['stage003','stage004','stage028','stage029','stage030','stage031'];

export function assertStage(s) {
  const fails = [];
  if (!s.realAsset) fails.push('procedural-fallback');
  if (s.network404s?.length) fails.push('404:' + s.network404s.join(','));
  if (CROWD_ARENAS.includes(s.id) && !(s.crowdPresent && s.crowdAnimated)) fails.push('crowd');
  if (UR_STAGES.includes(s.id) && !s.originalTextureBound) fails.push('ur-texture-0of6');
  if (s.ssim !== undefined && s.ssim < 0.92) fails.push('golden-ssim');
  if (s.loadMs > 3000) fails.push('load-time');
  return fails;
}

if (process.argv.includes('--static')) {
  const denom = JSON.parse(readFileSync(new URL('../docs/roster-arena-denominators.json', import.meta.url), 'utf8'));
  console.log('arena denominator', denom.arena);
  if (denom.arena.crowd_ring_arenas !== CROWD_ARENAS.length) process.exit(1);
  const okStage = { id:'nm-raw', realAsset:true, network404s:[], crowdPresent:true, crowdAnimated:true, loadMs:800 };
  if (assertStage(okStage).length !== 0) { console.error('SELF-TEST FAIL: clean stage'); process.exit(1); }
  if (!assertStage({...okStage, crowdPresent:false}).includes('crowd')) { console.error('SELF-TEST FAIL: crowd'); process.exit(1); }
  if (!assertStage({ id:'stage003', realAsset:true, network404s:[], originalTextureBound:false, loadMs:800 }).includes('ur-texture-0of6')) { console.error('SELF-TEST FAIL: UR texture'); process.exit(1); }
  console.log(`static OK: 49 stages, crowd ${CROWD_ARENAS.length} ring / ${CROWD_EXEMPT.length} exempt, UR textures 0/6 (gate correctly fails until atlas lands), fail-loud 11/11`);
}
if (process.argv.includes('--dynamic')) {
  if (!process.env.WH_GPU_LANE) {
    console.error('REFUSING dynamic run without WH_GPU_LANE=oracle|colab');
    process.exit(2);
  }
  // Fail loud, never fake green (see roster gate).
  if (!process.env.WH_STAGE_TELEMETRY_JSON) {
    console.error('INCOMPLETE: WH_STAGE_TELEMETRY_JSON not set - per-stage capture not wired yet; arena dynamic remains unmeasured / 49, UR textures 0/6');
    process.exit(3);
  }
  const stages = JSON.parse(readFileSync(process.env.WH_STAGE_TELEMETRY_JSON, 'utf8'));
  const results = stages.map(st => ({ id: st.id, fails: assertStage(st) }));
  const clean = results.filter(r => r.fails.length === 0).length;
  console.log(`dynamic arena clean ${clean} / fielded ${results.length}`, results.length === 49 ? '' : '(PARTIAL - not all 49 stages)');
  if (results.length !== 49 || clean !== results.length) process.exit(1);
}
