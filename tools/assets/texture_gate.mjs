#!/usr/bin/env node
// tools/assets/texture_gate.mjs — PERMANENT texture gate, CI side.
// Muse Fringe, 2026-12-31 (owner: permanently fix for ALL models).
//
//   node tools/assets/texture_gate.mjs            verify registry (CI)
//   node tools/assets/texture_gate.mjs --write    regenerate registry
//   node tools/assets/texture_gate.mjs --strict-manifest
//
// What it proves, or CI FAILS:
//   1. Every served model path has a registry expectation in
//      game/js/model-texture-expectations.js — fighter MODEL_URLS keys,
//      the attire-customization override (the actually-served path),
//      stage GLBs (literals + No Mercy template + cape-beach props),
//      weapon props, and every customization part catalog GLB/GLTF.
//      A remote-first model without an expectation is exactly the
//      Ryusan hole: bucket copy served with no texture check.
//   2. The registry matches the repo GLBs (kind + minTextured derived
//      from primitive counts; exemptions are explicit, below).
//   3. With --strict-manifest: the bucket upload manifest covers every
//      served path at the repo byte size. A stale manifest (the Dec 31
//      audit found it pinned to a 2026-10-26 commit, 66/214 fighter
//      paths missing, 69 keys size-divergent) fails until the bucket
//      is refreshed or a divergence is allowlisted with evidence.
//
// Runtime verdicts live in game/js/texture-gate.js. This tool only
// generates/verifies the expectation registry they consume.
// GLBs are read via `git cat-file` (blob:none sparse checkouts work,
// same as material_gate.mjs); only the JSON chunk is parsed.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseGlb, authoredFlat, PLACEHOLDER_RE } from '../../game/js/material-resolve.js';

const ROOT = process.env.WH_REPO_ROOT ||
  execFileSync('git', ['rev-parse', '--show-toplevel']).toString().trim();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const exists = (rel) => fs.existsSync(path.join(ROOT, rel));

/* Explicit exemptions: kind is NEVER inferred from a candidate's
 * colours at runtime; these are reviewed, named, and carry a reason.
 * Adding an entry here is the reviewed act that makes a textureless
 * model legitimate. Anything textureless without an entry and without
 * authored-flat primitives is generated as 'quarantined' (never loads
 * white; the fix is a textured model or a reviewed entry here). */
export const EXPLICIT_EXEMPTIONS = new Map([
  ['game/assets/models/rin-body-v2.glb',
    { kind: 'authored-silhouette', note: 'Rin Truth silhouette: featureless white by canon (2026-12-23)' }],
  ['game/assets/stages/t7-mishima-dojo/mishima-dojo.glb',
    { kind: 'authored-flat', note: 'private-only untextured rip; source shipped no textures' }],
]);
const RUNTIME_TINTED_PATHS = new Set([
  'customization/templates/meshes/super-heavyweight.glb',
  'customization/templates/meshes/powerhouse.glb',
  'customization/templates/meshes/showman.glb',
  'customization/templates/meshes/technician.glb',
  'customization/templates/meshes/highflyer.glb',
  'customization/templates/meshes/luchador.glb',
  'customization/templates/meshes/powerhouse-w.glb',
  'customization/templates/meshes/athletic-w.glb',
  'customization/templates/meshes/striker-w.glb',
]);

export function repoPathForUrl(url) {
  const tops = ['game/', 'customization/', 'roster/', 'packages/', 'teardown/', 'docs/', 'lab/'];
  const clean = String(url).split(/[?#]/, 1)[0].replace(/^\//, '');
  for (const top of tops) if (clean.startsWith(top)) return clean;
  const parts = ['game'];
  for (const seg of clean.split('/')) {
    if (seg === '' || seg === '.') continue;
    if (seg === '..') { parts.pop(); continue; }
    parts.push(seg);
  }
  return parts.join('/');
}

/* Every served model path, by surface. Keep in sync with the loaders:
 * assets.js (MODEL_URLS + override), stages.js, weapons-inferno-field.js,
 * customization-consumer.js (registry + catalogs). The completeness test
 * (test/texture-gate.test.mjs) re-derives the fighter/stage/weapon sets
 * independently so a parser drift here cannot silently shrink coverage. */
export function servedPaths() {
  const out = new Map(); // repoPath -> surface
  const add = (p, surface) => { if (p && !out.has(p)) out.set(p, surface); };
  const assets = read('game/js/assets.js');
  const block = assets.slice(assets.indexOf('MODEL_URLS = {'),
    assets.indexOf('\n};', assets.indexOf('MODEL_URLS = {')));
  for (const m of block.matchAll(/^\s*'?([\w-]+)'?:\s*'([^']+\.glb)'/gm)) {
    add(repoPathForUrl(m[2]), `fighter:${m[1]}`);
  }
  if (exists('game/js/attire-customizations.js')) {
    for (const m of read('game/js/attire-customizations.js')
      .matchAll(/'([\w-]+)':\s*'([^']+\.glb)'/g)) {
      add(repoPathForUrl(m[2]), `attire-override:${m[1]}`);
    }
  }
  const stages = read('game/js/stages.js');
  for (const m of stages.matchAll(/glb:\s*'([^']+\.glb)'/g)) add(repoPathForUrl(m[1]), 'stage');
  for (const m of stages.matchAll(/loadGlbCandidates\(new GLTFLoader\(\),\s*'([^']+\.glb)'/g)) {
    add(repoPathForUrl(m[1]), 'stage');
  }
  for (const m of stages.matchAll(/\['nm-[\w-]+',\s*'[^']*',\s*'([\w-]+)'/g)) {
    add(`game/assets/stages/nomercy/${m[1]}.glb`, 'stage:nomercy');
  }
  const beach = stages.match(/beachProps\s*=\s*\[([\s\S]*?)\];/);
  if (beach) for (const m of beach[1].matchAll(/\['([\w-]+)',/g)) {
    add(`game/assets/stages/cape-beach/${m[1]}.glb`, 'stage:cape-beach');
  }
  const weapons = read('game/js/weapons-inferno-field.js');
  for (const m of weapons.matchAll(/file:\s*'([^']+\.glb)'/g)) add(repoPathForUrl(m[1]), 'weapon');
  const catalogs = ['customization/PARTS-REGISTRY.json',
    'customization/parts/no-mercy/CATALOG.json',
    'customization/parts/tekken7/CATALOG.json',
    'customization/parts/tekken6/CATALOG.json',
    'customization/parts/tekken5/CATALOG.json',
    'customization/parts/defjam/CATALOG.json',
    'customization/parts/wmxix/CATALOG.json'];
  for (const cat of catalogs) {
    if (!exists(cat)) continue;
    const data = JSON.parse(read(cat));
    for (const part of data.parts || []) {
      if (typeof part.glb === 'string' && /\.(glb|gltf)$/i.test(part.glb)) {
        add(part.glb, `part:${cat}`);
      }
    }
  }
  return out;
}

function blobBytes(repoPath) {
  return execFileSync('git', ['cat-file', 'blob', `HEAD:${repoPath}`],
    { cwd: ROOT, maxBuffer: 2 ** 31 });
}

export function classifyGltfJson(json) {
  const mats = json.materials || [], images = json.images || [],
    textures = json.textures || [], views = json.bufferViews || [];
  const counts = { textured: 0, vertex_color: 0, authored_flat: 0, untextured: 0 };
  for (const mesh of json.meshes || []) for (const pr of mesh.primitives || []) {
    const vc = pr.attributes && pr.attributes.COLOR_0 != null;
    const mat = pr.material == null ? null : mats[pr.material];
    if (!mat) { counts.untextured++; continue; }
    const pb = mat.pbrMetallicRoughness || {};
    const bt = pb.baseColorTexture ||
      (mat.extensions && mat.extensions.KHR_materials_pbrSpecularGlossiness &&
       mat.extensions.KHR_materials_pbrSpecularGlossiness.diffuseTexture);
    if (bt) {
      const tex = textures[bt.index];
      let src = tex && tex.source;
      if (tex && tex.extensions) {
        for (const k of ['EXT_texture_webp', 'KHR_texture_basisu', 'EXT_texture_avif']) {
          if (tex.extensions[k]) src = tex.extensions[k].source;
        }
      }
      const img = src == null ? null : images[src];
      const ok = !!(img && (img.uri ? img.uri.length > 0
        : views[img.bufferView] && views[img.bufferView].byteLength > 0));
      counts[ok ? 'textured' : 'untextured']++;
    } else if (vc) counts.vertex_color++;
    else if (PLACEHOLDER_RE.test((mat.name || '').trim()) || !(mat.name || '').trim()) counts.untextured++;
    else if (authoredFlat(pb.baseColorFactor)) counts.authored_flat++;
    else counts.untextured++;
  }
  return counts;
}

function materialStatus() {
  try {
    const t = read('game/js/material-status.js');
    return JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1));
  } catch { return { resolve: {}, quarantine: {} }; }
}

/* key -> repoPath for donor/quarantine mapping (MODEL_URLS only). */
function fighterKeyPaths() {
  const assets = read('game/js/assets.js');
  const block = assets.slice(assets.indexOf('MODEL_URLS = {'),
    assets.indexOf('\n};', assets.indexOf('MODEL_URLS = {')));
  const map = new Map();
  for (const m of block.matchAll(/^\s*'?([\w-]+)'?:\s*'([^']+\.glb)'/gm)) {
    map.set(m[1], repoPathForUrl(m[2]));
  }
  return map;
}

export function generateExpectations() {
  const status = materialStatus();
  const keyPaths = fighterKeyPaths();
  const donorPaths = new Set(Object.keys(status.resolve || {})
    .map((k) => keyPaths.get(k)).filter(Boolean));
  const quarantinePaths = new Set(Object.keys(status.quarantine || {})
    .map((k) => keyPaths.get(k)).filter(Boolean));
  const entries = {};
  const problems = [];
  for (const [repoPath, surface] of [...servedPaths()].sort()) {
    const exempt = EXPLICIT_EXEMPTIONS.get(repoPath);
    let json = null, bytes = null;
    try {
      const buf = blobBytes(repoPath);
      bytes = buf.length;
      json = repoPath.endsWith('.gltf')
        ? JSON.parse(buf.toString('utf8'))
        : parseGlb(new Uint8Array(buf)).json;
    } catch (e) {
      if (!exempt) problems.push(`${repoPath} (${surface}): not in repo / unparseable: ${e.message || e}`);
      entries[repoPath] = { kind: exempt ? exempt.kind : 'quarantined',
        ...(exempt && exempt.note ? { note: exempt.note } : {}) };
      continue;
    }
    const c = classifyGltfJson(json);
    let kind;
    if (exempt) kind = exempt.kind;
    else if (quarantinePaths.has(repoPath)) kind = 'quarantined';
    else if (donorPaths.has(repoPath)) kind = 'donor-texture';
    else if (RUNTIME_TINTED_PATHS.has(repoPath)) kind = 'runtime-tinted';
    else if (c.textured > 0) kind = 'texture';
    else if (c.vertex_color > 0 && c.untextured === 0) kind = 'vertex-color';
    else if (c.authored_flat > 0 && c.untextured === 0 && c.vertex_color === 0) kind = 'authored-flat';
    else kind = 'quarantined';
    const entry = { kind, bytes, images: (json.images || []).length,
      texturedPrims: c.textured, vertexColorPrims: c.vertex_color,
      authoredFlatPrims: c.authored_flat, untexturedPrims: c.untextured };
    if (kind === 'texture' || kind === 'runtime-tinted') {
      entry.minTextured = Math.max(1, Math.ceil(c.textured / 2));
    }
    if (kind === 'vertex-color') entry.minVertexColor = Math.max(1, Math.ceil(c.vertex_color / 2));
    if (exempt && exempt.note) entry.note = exempt.note;
    entries[repoPath] = entry;
  }
  return { entries, problems };
}

function registryText(entries) {
  return `/* game/js/model-texture-expectations.js — GENERATED by
 * tools/assets/texture_gate.mjs --write. Do not hand-edit.
 * kind: texture | vertex-color | authored-flat | authored-silhouette |
 *       runtime-tinted | donor-texture | quarantined
 * See game/js/texture-gate.js for verdict rules. */
export const MODEL_TEXTURE_EXPECTATIONS = ${JSON.stringify(entries, null, 1)};

export function expectationForRepoPath(repoPath) {
  return MODEL_TEXTURE_EXPECTATIONS[repoPath] || null;
}
`;
}

function main() {
  const args = process.argv.slice(2);
  const { entries, problems } = generateExpectations();
  const regRel = 'game/js/model-texture-expectations.js';
  if (args.includes('--write')) {
    fs.writeFileSync(path.join(ROOT, regRel), registryText(entries));
    console.log(`texture gate: wrote ${Object.keys(entries).length} expectations to ${regRel}`);
  } else {
    if (!exists(regRel)) {
      console.log(`::error::${regRel} missing — run node tools/assets/texture_gate.mjs --write`);
      process.exit(1);
    }
    const current = read(regRel);
    const expected = registryText(entries);
    // Seed registries (fighter/stage/weapon only) are a known landing
    // step, not a pass: report the gap count and fail in strict mode.
    const missing = Object.keys(entries).filter((p) => !current.includes(JSON.stringify(p)));
    if (missing.length) {
      console.log(`::error::texture registry missing ${missing.length} served paths ` +
        `(first: ${missing.slice(0, 5).join(', ')}) — regenerate with --write`);
      if (!args.includes('--allow-seed')) process.exit(1);
    } else if (current !== expected) {
      console.log('::error::texture registry stale vs repo GLBs — regenerate with --write');
      process.exit(1);
    }
  }
  for (const p of problems) console.log(`::error::${p}`);
  const kinds = {};
  for (const e of Object.values(entries)) kinds[e.kind] = (kinds[e.kind] || 0) + 1;
  console.log(`texture gate: ${Object.keys(entries).length} served paths ` +
    Object.entries(kinds).map(([k, n]) => `${k}=${n}`).join(' '));
  if (args.includes('--strict-manifest')) {
    const manifest = JSON.parse(read('tools/deploy/r2-upload-manifest.json'));
    const man = new Map((manifest.entries || []).map((e) => [e.repo_path, e]));
    let bad = 0;
    for (const [repoPath, entry] of Object.entries(entries)) {
      const m = man.get(repoPath);
      if (!m) { console.log(`::error::bucket manifest missing served path ${repoPath}`); bad++; }
      else if (entry.bytes && m.bytes !== entry.bytes) {
        console.log(`::error::bucket manifest divergent ${repoPath}: manifest ${m.bytes} B vs repo ${entry.bytes} B`);
        bad++;
      }
    }
    console.log(`texture gate manifest: ${bad} missing/divergent served paths ` +
      `(manifest commit ${manifest.commit || 'unknown'})`);
    if (bad) process.exit(1);
  }
  if (problems.length && !args.includes('--allow-seed')) process.exit(1);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) main();
