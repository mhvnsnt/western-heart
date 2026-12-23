/* Western Heart roster dynamic cleanliness gate (board item 7).
   Industry pattern: deterministic stepped in-engine WebGL capture +
   skeletal telemetry assertions + golden frames. No sampled subset
   claimed roster-wide; headline is clean X / fielded Y only.
   Dynamic run: Oracle A1 / Colab GPU lane (never slow CPU).
   Static denominator check runs anywhere: node test/roster-cleanliness-gate.mjs --static
*/
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

export const THRESHOLDS = {
  minJoints: 49, crushDet: [0.8, 1.25], aabbVol: [0.6, 1.6],
  twistDegMax: 120, handcuffCm: 5, handcuffFrames: 30,
  ssimMin: 0.92, alphaDeltaMax: 0.02, facingVelDegMax: 15,
  groundCm: 3, footSkateCmS: 8, p95FrameMs: 16.7, audioRmsDbfsMin: -40,
};

export function assertFrame(f, t = THRESHOLDS) {
  const fails = [];
  if (!f.skin || f.joints < t.minJoints) fails.push('rigged-only');
  if (!f.clipAdvancing) fails.push('no-animation');
  if (f.boneDetMin < t.crushDet[0] || f.boneDetMax > t.crushDet[1]) fails.push('crush');
  if (f.aabbVolRatio < t.aabbVol[0] || f.aabbVolRatio > t.aabbVol[1]) fails.push('crush-aabb');
  if (f.maxTwistDeg > t.twistDegMax || f.axisFlip) fails.push('twist');
  if (f.handLockFrames > t.handcuffFrames) fails.push('handcuff');
  if (f.nanVerts || f.degenerateRatio > 0.01) fails.push('holes-mesh');
  if (f.locomoting && f.facingVelDeg > t.facingVelDegMax && !f.whitelistedClip) fails.push('facing-velocity');
  if (f.grounded && Math.abs(f.rootYcm) > t.groundCm) fails.push('grounding');
  return fails;
}

export function summarize(results) {
  const fielded = results.length;
  const clean = results.filter(r => r.fails.length === 0).length;
  return { clean, fielded, headline: `clean ${clean} / fielded ${fielded}` };
}

if (process.argv.includes('--static')) {
  const denom = JSON.parse(readFileSync(new URL('../docs/roster-arena-denominators.json', import.meta.url), 'utf8'));
  if (denom.roster.fieldable_attire_denominator !== 159) process.exit(1);
  // Assertion self-test: a gate that cannot fail is not a gate.
  const clean = { skin:true, joints:65, clipAdvancing:true, boneDetMin:0.95, boneDetMax:1.05,
    aabbVolRatio:1.0, maxTwistDeg:40, axisFlip:false, handLockFrames:0, nanVerts:false,
    degenerateRatio:0, locomoting:true, facingVelDeg:5, grounded:true, rootYcm:1 };
  const cases = [
    ['clean frame passes', assertFrame(clean).length === 0],
    ['unrigged fails', assertFrame({...clean, skin:false, joints:0}).includes('rigged-only')],
    ['crush fails', assertFrame({...clean, boneDetMin:0.5}).includes('crush')],
    ['twist fails', assertFrame({...clean, maxTwistDeg:170}).includes('twist')],
    ['facing!=velocity fails', assertFrame({...clean, facingVelDeg:90}).includes('facing-velocity')],
  ];
  for (const [name, ok] of cases) { if (!ok) { console.error('SELF-TEST FAIL:', name); process.exit(1); } }
  console.log('static denominator OK: 159 fieldable attires (165 slots - 6 unrigged never fielded); assertion self-test 5/5');
}

if (process.argv.includes('--dynamic')) {
  // Requires GPU lane harness injecting window.__whTelemetry per stepped frame
  // (Playwright/Chromium ANGLE WebGL2 on Oracle/Colab). Refuse CPU fallback.
  if (!process.env.WH_GPU_LANE) {
    console.error('REFUSING dynamic run: set WH_GPU_LANE=oracle|colab (TOP LAW: never slow CPU)');
    process.exit(2);
  }
  // Fail loud, never fake green: without real per-attire telemetry
  // (WH_TELEMETRY_JSON from the in-engine stepped capture) this is
  // INCOMPLETE, not a pass, and no proof artifact is written.
  if (!process.env.WH_TELEMETRY_JSON) {
    console.error('INCOMPLETE: WH_TELEMETRY_JSON not set - window.__whTelemetry harness not wired yet; dynamic cleanliness remains unmeasured / 159');
    process.exit(3);
  }
  const telemetry = JSON.parse(readFileSync(process.env.WH_TELEMETRY_JSON, 'utf8'));
  const results = telemetry.map(r => ({ id: r.id, fails: r.frames.flatMap(assertFrame) }));
  const summary = summarize(results);
  mkdirSync('proof/roster-cleanliness', { recursive: true });
  writeFileSync('proof/roster-cleanliness/gate.json',
    JSON.stringify({ status: summary.fielded === 159 ? 'complete' : 'partial', lane: process.env.WH_GPU_LANE, ...summary, results }, null, 2));
  console.log('dynamic', summary.headline, summary.fielded === 159 ? '' : '(PARTIAL - not roster-wide)');
  if (summary.fielded !== 159 || summary.clean !== summary.fielded) process.exit(1);
}
