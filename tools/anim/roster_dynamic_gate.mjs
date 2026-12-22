#!/usr/bin/env node
/* Roster dynamic cleanliness gate (owner 2026-12-21, board item 7).
   Per fighter, through the GAME'S OWN animation path
   (tools/anim/clay_render.mjs buildFighter: assets.createInstance +
   bound bank clips retargeted onto the fighter's own rig), sampled
   over stance / walkFwd / light:
     - crush: sampled triangle edge-length ratio vs bind pose
       (p99 must stay inside LIMITS.crushRatio; a crushed limb
       collapses edges toward 0, a stretched one blows them up)
     - holes: fraction of sampled triangles degenerate (area ~0)
       in pose that were not degenerate in bind
     - twist: leg_gate shin/ankle twist + knee-back + toes-back
     - handcuff: both wrists behind the hips plane and close
       together while the clip is a stance/walk (arms cuffed behind
       the back is never a stance)
     - facing==velocity: during walkFwd, hips forward (bind forward
       carried by hips rotation) dot hips travel direction; walking
       backward (facing away from velocity) fails
   Usage:
     node tools/anim/roster_dynamic_gate.mjs --all [--json out.json]   (60 Hz, test rigs excluded)
     node tools/anim/roster_dynamic_gate.mjs --fighter bannon,madelyn,bf-maime
   Exit 1 when any measured fighter fails; missing clip/bank is
   reported per fighter, never silently passed. */
import { writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const CR = await import(join(ROOT, 'tools/anim/clay_render.mjs'));
const LG = await import(join(ROOT, 'tools/anim/leg_gate.mjs'));
const THREE = await import('three');

export const LIMITS = {
  crushRatioLo: 0.35, crushRatioHi: 2.6, crushP99FailFrac: 0.02,
  holeFrac: 0.01, handcuffDist: 0.35, facingVelocityDot: 0.2,
};

export function judgeDynamic(m) {
  const fails = [];
  if (m.crushBadFrac > LIMITS.crushP99FailFrac)
    fails.push(`crush/stretch ${(m.crushBadFrac * 100).toFixed(1)}% sampled edges outside ${LIMITS.crushRatioLo}-${LIMITS.crushRatioHi}x bind`);
  if (m.holeFrac > LIMITS.holeFrac)
    fails.push(`holes ${(m.holeFrac * 100).toFixed(1)}% sampled triangles degenerate in pose`);
  if (m.handcuffFrames > 0)
    fails.push(`handcuff arms behind back in ${m.handcuffFrames} stance/walk frames`);
  if (m.facingVelocityDot != null && m.facingVelocityDot < LIMITS.facingVelocityDot)
    fails.push(`facing!=velocity dot ${m.facingVelocityDot.toFixed(2)} (walking backward)`);
  for (const f of m.legFails || []) fails.push(f);
  return fails;
}

function skinnedSamples(model, maxTris = 2500) {
  const samples = [];
  model.traverse((o) => {
    if (!o.isSkinnedMesh || !o.skeleton) return;
    const g = o.geometry, idx = g.index, pos = g.attributes.position;
    if (!idx || !pos) return;
    const stride = Math.max(1, Math.floor(idx.count / 3 / maxTris));
    for (let t = 0; t < idx.count / 3; t += stride)
      samples.push({ mesh: o, tri: [idx.getX(t * 3), idx.getX(t * 3 + 1), idx.getX(t * 3 + 2)] });
  });
  return samples;
}

function samplePositions(samples) {
  const v = new THREE.Vector3();
  return samples.map(({ mesh, tri }) => tri.map((i) => {
    v.fromBufferAttribute(mesh.geometry.attributes.position, i);
    mesh.applyBoneTransform(i, v);
    return v.clone().applyMatrix4(mesh.matrixWorld);
  }));
}

const edgeLens = (tris) => tris.flatMap(([a, b, c]) =>
  [a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)]);
const triArea = ([a, b, c]) =>
  new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).length() / 2;

function findBone(model, re) {
  let hit = null;
  model.traverse((o) => { if (!hit && o.isBone && re.test(o.name)) hit = o; });
  return hit;
}

export async function gateFighterDynamic(fx, { fps = 60, secs = 1.5, id } = {}) { // 60 Hz frame audit (owner 2026-12-22)
  const { inst } = fx;
  const model = inst.model;
  const L = LG.findLegs(model);
  const ref = (L.legs.L && L.legs.R) ? LG.captureBind(model, L.legs) : null;
  const samples = skinnedSamples(model);
  if (!samples.length) return { id, error: 'no skinned triangles sampled', clips: {} };
  model.traverse((o) => { if (o.isSkinnedMesh && o.skeleton) o.skeleton.pose(); });
  fx.root.updateMatrixWorld(true);
  const bindTris = samplePositions(samples);
  const bindEdges = edgeLens(bindTris);
  const bindAreas = bindTris.map(triArea);
  const hips = findBone(model, /^(mixamorig[:_]?)?Hips$|pelvis/i);
  // Body forward in HIPS-LOCAL space, captured at bind (leg_gate's
  // facing vote). Assuming hips local +Z is forward false-positived
  // handcuff/facing on rigs whose hips rest frame differs
  // (diablo/retsu/burger: hips local +Z posed to (0.9,0,-0.45)
  // while wrists sit in front at +Z; pantera's frame matches).
  let hipsFwdLocal = new THREE.Vector3(0, 0, 1);
  if (hips && ref && ref.fwd) {
    hipsFwdLocal = ref.fwd.clone().applyQuaternion(
      hips.getWorldQuaternion(new THREE.Quaternion()).invert());
  }
  const hipsFwd = () => hipsFwdLocal.clone()
    .applyQuaternion(hips.getWorldQuaternion(new THREE.Quaternion()));
  const wristL = findBone(model, /LeftHand$/i), wristR = findBone(model, /RightHand$/i);
  const out = { id, sampledTris: samples.length, clips: {} };
  for (const name of ['stance', 'walkFwd', 'light']) {
    const clip = fx.clips && fx.clips[name];
    if (!clip) { out.clips[name] = { missing: true }; continue; }
    inst.mixer.stopAllAction();
    const a = inst.mixer.clipAction(clip);
    a.reset(); a.setLoop(THREE.LoopRepeat, Infinity); a.setEffectiveWeight(1); a.play();
    const nF = Math.max(1, Math.round(Math.min(secs, clip.duration || secs) * fps));
    let crushBad = 0, crushTotal = 0, holes = 0, holeTotal = 0, handcuffFrames = 0;
    const legFails = new Set();
    let hipsStart = null, hipsEnd = null, fwdSum = new THREE.Vector3();
    for (let f = 0; f < nF; f++) {
      inst.mixer.update(f === 0 ? 0 : 1 / fps);
      fx.root.updateMatrixWorld(true);
      const tris = samplePositions(samples);
      const edges = edgeLens(tris);
      for (let i = 0; i < edges.length; i++) {
        if (bindEdges[i] < 1e-5) continue;
        crushTotal++;
        const r = edges[i] / bindEdges[i];
        if (r < LIMITS.crushRatioLo || r > LIMITS.crushRatioHi) crushBad++;
      }
      tris.forEach((tri, i) => {
        if (bindAreas[i] < 1e-7) return;
        holeTotal++;
        if (triArea(tri) < bindAreas[i] * 0.02) holes++;
      });
      if (ref) for (const fail of LG.judge(LG.measure(model, L.legs, ref))) { const k = fail.replace(/-?\d+(\.\d+)?/g, '#'); if (![...legFails].some((f) => f.replace(/-?\d+(\.\d+)?/g, '#') === k)) legFails.add(fail); }
      if (hips && wristL && wristR && name !== 'light') {
        const hp = hips.getWorldPosition(new THREE.Vector3());
        const fwd = hipsFwd();
        fwd.y = 0; fwd.normalize();
        const wl = wristL.getWorldPosition(new THREE.Vector3());
        const wr = wristR.getWorldPosition(new THREE.Vector3());
        const behindL = wl.clone().sub(hp).dot(fwd) < -0.12;
        const behindR = wr.clone().sub(hp).dot(fwd) < -0.12;
        if (behindL && behindR && wl.distanceTo(wr) < LIMITS.handcuffDist) handcuffFrames++;
      }
      if (hips && name === 'walkFwd') {
        const hp = hips.getWorldPosition(new THREE.Vector3());
        if (!hipsStart) hipsStart = hp.clone();
        hipsEnd = hp.clone();
        const fwd = hipsFwd();
        fwd.y = 0; if (fwd.lengthSq() > 1e-8) fwdSum.add(fwd.normalize());
      }
    }
    let facingVelocityDot = null;
    if (hipsStart && hipsEnd) {
      const vel = hipsEnd.clone().sub(hipsStart); vel.y = 0;
      if (vel.length() > 0.05 && fwdSum.lengthSq() > 1e-8)
        facingVelocityDot = fwdSum.normalize().dot(vel.normalize());
    }
    const m = {
      frames: nF,
      crushBadFrac: crushTotal ? crushBad / crushTotal : 0,
      holeFrac: holeTotal ? holes / holeTotal : 0,
      handcuffFrames, facingVelocityDot,
      legFails: [...legFails],
    };
    m.fails = judgeDynamic(m);
    out.clips[name] = m;
  }
  inst.mixer.stopAllAction();
  out.fails = Object.values(out.clips).flatMap((c) => c.fails || []);
  out.missingClips = Object.entries(out.clips).filter(([, c]) => c.missing).map(([n]) => n);
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const opt = (k, d = null) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
  const { FULL_ROSTER } = await import(join(ROOT, 'game/js/roster-full.js'));
  // Test rigs (madelyn: morphs/bones/joints/keys reference, owner
  // 2026-12-22) are not roster fighters: excluded from --all and
  // from the clean denominator. --fighter madelyn still measures her.
  const ids = args.includes('--all') ? FULL_ROSTER.filter((r) => !r.testRig).map((r) => r.id)
    : (opt('--fighter') || '').split(',').filter(Boolean);
  const report = [];
  let measured = 0, clean = 0;
  if (args.includes('--all') && !process.env.WH_GATE_CHILD) {
    // One child process per fighter: buildFighter caches GLTFs/banks
    // in-process and the full 84-fighter run OOM-killed at ~24/84 on
    // a 6GB VM (measured 2026-12-21). Isolation frees each model.
    const { execFileSync } = await import('node:child_process');
    const { mkdtempSync, readFileSync, rmSync } = await import('node:fs');
    const { tmpdir } = await import('node:os');
    const dir = mkdtempSync(join(tmpdir(), 'wh-gate-'));
    for (const id of ids) {
      const jf = join(dir, id + '.json');
      let out = '';
      try {
        out = execFileSync(process.execPath, [process.argv[1], '--fighter', id, '--json', jf],
          { env: { ...process.env, WH_GATE_CHILD: '1' }, encoding: 'utf8', timeout: 600000 });
      } catch (e) { out = String(e.stdout || ''); if (!out) out = `${id}: ERROR child failed ${String(e.message || e).slice(0, 160)}\n`; }
      process.stdout.write(out.split('\n').filter((l) => !l.startsWith('roster dynamic gate:')).join('\n'));
      let r;
      try { r = JSON.parse(readFileSync(jf, 'utf8'))[0]; } catch { r = { id, error: 'child produced no JSON' }; }
      report.push(r);
      if (!r.error) { measured++; if (!r.fails.length && !r.missingClips.length) clean++; }
    }
    rmSync(dir, { recursive: true, force: true });
    console.log(`roster dynamic gate: measured ${measured}/${ids.length}, clean ${clean}/${ids.length}`);
    if (opt('--json')) writeFileSync(opt('--json'), JSON.stringify(report, null, 1));
    process.exit(clean === ids.length ? 0 : 1);
  }
  for (const id of ids) {
    let r;
    try {
      const l = console.log, w = console.warn; console.log = console.warn = () => {};
      let fx; try { fx = await CR.buildFighter(id); } finally { console.log = l; console.warn = w; }
      r = await gateFighterDynamic(fx, { id });
    } catch (e) { r = { id, error: String(e && e.message || e) }; }
    report.push(r);
    if (r.error) { console.log(`${id}: ERROR ${r.error}`); continue; }
    measured++;
    const ok = !r.fails.length && !r.missingClips.length;
    if (ok) clean++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${id} sampledTris=${r.sampledTris}` +
      (r.missingClips.length ? ` missing=${r.missingClips.join(',')}` : '') +
      (r.fails.length ? ` :: ${r.fails.join('; ')}` : ''));
  }
  console.log(`roster dynamic gate: measured ${measured}/${ids.length}, clean ${clean}/${ids.length}`);
  if (opt('--json')) writeFileSync(opt('--json'), JSON.stringify(report, null, 1));
  process.exit(clean === ids.length ? 0 : 1);
}
