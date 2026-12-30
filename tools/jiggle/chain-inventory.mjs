// Western Heart — secondary-motion chain inventory across the roster.
// Measures every fighter's default model (FULL_ROSTER model -> MODEL_URLS)
// from its GLB skeleton header only (JSON chunk via HTTP range request,
// no full model download), then classifies joints with the SAME
// classifiers the game uses at runtime (game/js/jiggle.js soft tissue +
// game/js/springbones.js chains), so inventory and wiring cannot drift.
// Run: node tools/jiggle/chain-inventory.mjs [git-sha]
// Writes game/data/jiggle-chain-inventory-20261230.json — Muse Fringe
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const realFetch = globalThis.fetch; // node_game_env replaces fetch() with a local-only stub

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
await import(join(ROOT, 'tools/anim/node_game_env.mjs'));
const { classifySoftTissueBone } = await import(join(ROOT, 'game/js/jiggle.js'));
const { classifyChainBone } = await import(join(ROOT, 'game/js/springbones.js'));

const SHA = process.argv[2] || 'main';
const BASE = `https://raw.githubusercontent.com/mhvnsnt/western-heart/${SHA}/`;

const assets = readFileSync(join(ROOT, 'game/js/assets.js'), 'utf8');
const block = assets.match(/export const MODEL_URLS = \{([\s\S]*?)\n\};/)[1];
const urls = {};
for (const m of block.matchAll(/^\s*'?([\w-]+)'?:\s*'([^']+\.glb)'/gm)) urls[m[1]] = m[2];
const rosterSrc = readFileSync(join(ROOT, 'game/js/roster-full.js'), 'utf8');
const modelOf = {};
for (const m of rosterSrc.matchAll(/\{\s*id:\s*'([\w-]+)'[^}]*?model:\s*'([\w-]+)'/gs))
  modelOf[m[1]] = m[2];
const checklist = JSON.parse(readFileSync(
  join(ROOT, 'game/data/characters-done-checklist-20261230.json'), 'utf8'));
const ids = checklist.fighters.map((f) => f.id);

function repoPath(url) {
  const parts = ('game/' + url).split('/');
  const out = [];
  for (const p of parts) { if (p === '..') out.pop(); else if (p !== '.') out.push(p); }
  return out.join('/');
}

async function rangeGet(url, range) {
  const res = await realFetch(url, { headers: { Range: range } });
  if (!res.ok && res.status !== 206) throw new Error(`${res.status} ${url}`);
  return Buffer.from(await res.arrayBuffer());
}

async function glbJoints(path) {
  const url = BASE + path.split('/').map(encodeURIComponent).join('/');
  const head = await rangeGet(url, 'bytes=0-19');
  const total = head.readUInt32LE(8);
  const clen = head.readUInt32LE(12);
  const jsonBuf = await rangeGet(url, `bytes=20-${20 + clen - 1}`);
  const gltf = JSON.parse(jsonBuf.toString('utf8'));
  const nodes = (gltf.nodes || []).map((n) => n.name || '');
  const joints = [...new Set((gltf.skins || [])
    .flatMap((s) => s.joints || []).map((j) => nodes[j]).filter(Boolean))].sort();
  return { bytes: total, joints };
}

const fighters = {};
let done = 0;
await Promise.all(ids.map(async (id) => {
  const model = modelOf[id] || id;
  const url = urls[model] || urls[id] || urls[id + '-attire1'];
  const path = repoPath(url);
  const { bytes, joints } = await glbJoints(path);
  const soft = {}, chains = {};
  for (const j of joints) {
    const s = classifySoftTissueBone(j);
    if (s) (soft[s] ||= []).push(j);
    const c = classifyChainBone(j);
    if (c) (chains[c] ||= []).push(j);
  }
  // pectoral satellites are not driven when breast bones exist (jiggle.js)
  const drivenSoft = Object.entries(soft)
    .filter(([fam]) => !(fam === 'pectoral' && soft.breast))
    .reduce((n, [, v]) => n + v.length, 0);
  fighters[id] = { model, path, bytes, jointCount: joints.length, soft, chains, drivenSoftBones: drivenSoft };
  if (++done % 20 === 0) console.error(`inventory ${done}/${ids.length}`);
}));

const has = (fn) => ids.filter((id) => fn(fighters[id])).length;
const summary = {
  fighters: ids.length,
  measured: ids.length,
  withSoftTissue: has((f) => f.drivenSoftBones > 0),
  withBreast: has((f) => f.soft.breast || f.soft.pectoral),
  withButt: has((f) => f.soft.butt),
  withBelly: has((f) => f.soft.belly),
  withHairChain: has((f) => f.chains.hair),
  withTailChain: has((f) => f.chains.tail),
  withAccessoryChain: has((f) => f.chains.accessory),
  withClothChain: has((f) => f.chains.cloth),
  withAnySecondary: has((f) => f.drivenSoftBones > 0 ||
    ['hair', 'tail', 'accessory', 'cloth'].some((c) => f.chains[c])),
  withNoSecondaryBones: has((f) => f.drivenSoftBones === 0 &&
    !['hair', 'tail', 'accessory', 'cloth'].some((c) => f.chains[c])),
};
const out = {
  schema: 'wh-jiggle-chain-inventory-v1',
  date: '2026-12-30',
  signed: 'Muse Fringe',
  sourceSha: SHA,
  method: 'FULL_ROSTER model -> MODEL_URLS default GLB; skeleton joints from GLB JSON chunk (range fetch); classified by runtime classifiers in game/js/jiggle.js + game/js/springbones.js. Attires beyond default not measured.',
  summary,
  fighters,
};
writeFileSync(join(ROOT, 'game/data/jiggle-chain-inventory-20261230.json'),
  JSON.stringify(out, null, 1) + '\n');
console.log(JSON.stringify(summary, null, 1));
