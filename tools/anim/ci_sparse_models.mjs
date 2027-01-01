#!/usr/bin/env node
/* CI sparse-checkout expansion list for the roster dynamic gate.
   Prints repo-relative paths of every default model GLB the gate loads
   (FULL_ROSTER model keys through MODEL_URLS) plus material donor GLBs,
   one per line, for `git sparse-checkout add --no-cone`.
   Run after a sparse code checkout; imports game modules only. */
import { dirname, join, resolve, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
await import(join(ROOT, 'tools/anim/node_game_env.mjs'));
const { FULL_ROSTER } = await import(join(ROOT, 'game/js/roster-full.js'));
const { MODEL_URLS } = await import(join(ROOT, 'game/js/assets.js'));
const { MATERIAL_STATUS } = await import(join(ROOT, 'game/js/material-status.js'));
const paths = new Set();
const addKey = (key) => {
  const url = MODEL_URLS[key];
  if (!url) { console.error(`no MODEL_URLS entry for ${key}`); return; }
  paths.add(posix.normalize(posix.join('game', url)));
};
const only = process.argv.slice(2);
for (const c of FULL_ROSTER) {
  if (only.length && !only.includes(c.id)) continue;
  addKey(c.model);
  const plan = (MATERIAL_STATUS.resolve || {})[c.model];
  if (plan && plan.donor) addKey(plan.donor);
}
for (const p of [...paths].sort()) console.log(p);
console.error(`ci_sparse_models: ${FULL_ROSTER.length} fighters, ${paths.size} model files`);
