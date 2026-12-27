// Exporter gate test (Muse Fringe, 2026-12-26): fails if any
// UNUSED_DO_NOT_USE exporter is used. Arenas/models are never flagged.
// Full gate: tools/exporter-gate/check_exporters.py (registry + T3 hash
// lock). CI sparse checkout lacks tools/exporter-gate, so when it is
// absent this test enforces the same invocation + panoTint-baseline
// rules inline over the checked-out tree instead of skipping.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const gate = path.join(root, 'tools/exporter-gate/check_exporters.py');
if (existsSync(gate)) {
  try {
    const out = execFileSync('python3', [gate, root], { encoding: 'utf8' });
    console.log(out.trim());
  } catch (e) {
    console.error(String(e.stdout || e.message));
    process.exit(1);
  }
} else {
  const banned = ['build_t3_atlas.UNUSED_DO_NOT_USE.py', 'convert_nomercy.py',
    'build_ur_atlas.py', 'gltf_write.py', 't3_to_gltf.py',
    'convert_mishima_dojo.py', 'convert_no_mercy_parts.py', 'reskin_stage.py',
    'write_glb.py', 'lash_write_glb7.py'];
  const invoke = /(?:import|from|subprocess|os\.system|exec|spawn|python3?|bash|sh)\b[^\n]{0,160}/g;
  const errors = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      if (['.git', 'node_modules', 'vendor', 'teardown'].includes(name)) continue;
      const p = path.join(dir, name);
      if (statSync(p).isDirectory()) { walk(p); continue; }
      if (!/\.(py|js|mjs|sh|yml|yaml|json|toml)$/.test(name)) continue;
      const rel = path.relative(root, p);
      if (rel.startsWith('test/exporter-gate')) continue;
      for (const ln of readFileSync(p, 'utf8').split('\n')) {
        if (/^\s*(\/\/|#|\*|\/\*)/.test(ln)) continue;
        for (const m of ln.matchAll(invoke)) {
          for (const bn of banned) {
            if (m[0].includes(bn)) errors.push(`${rel}: invokes UNUSED exporter ${bn}`);
          }
        }
      }
    }
  };
  walk(root);
  const stages = path.join(root, 'game/js/stages.js');
  if (existsSync(stages)) {
    const text = readFileSync(stages, 'utf8');
    const count = (text.match(/vertexColors:[^}]{0,120}?panoTint|panoTint[^}]{0,120}?vertexColors/gs) || []).length;
    if (count > 2) errors.push(`game/js/stages.js: panoTint-on-vertexColors ${count} > locked baseline 2`);
  }
  if (errors.length) {
    console.error('EXPORTER GATE FAIL (inline CI mode):\n' + [...new Set(errors)].join('\n'));
    process.exit(1);
  }
  console.log('EXPORTER GATE PASS (inline CI mode: no UNUSED exporter invoked; panoTint baseline OK).');
}
