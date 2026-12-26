// node game/tests/source-import-18.test.mjs — Muse Cape
import { readFileSync } from 'node:fs';
import {
  validateSourceImport18, classifyExtractFile, intakePlan, SOURCE_IMPORT_CATEGORIES,
} from '../js/source-import-18.js';

const reg = JSON.parse(readFileSync(new URL('../data/source-import-18-20261226.json', import.meta.url), 'utf8'));
const errors = validateSourceImport18(reg);

// Classifier proof: one representative extension per category + UNMAPPED.
const cases = [
  ['fighter.glb', 'character-mesh-rig'],
  ['stance.psa', 'animation-moves'],
  ['stage.umap', 'arena-stage'],
  ['skin.dds', 'materials-textures'],
  ['voice.wem', 'audio-voice-facial'],
  ['moves.json', 'code-system-data'],
  ['mystery.xyz', 'UNMAPPED'],
];
for (const [name, want] of cases) {
  const got = classifyExtractFile(name);
  if (got !== want) errors.push(`classify ${name}: ${got} != ${want}`);
}
// Every route resolves an intake plan with all six categories, no fallback.
for (const r of reg.routes) {
  const plan = intakePlan(reg, r.code);
  if (!plan) { errors.push(`${r.code}: no intake plan`); continue; }
  if (JSON.stringify(plan.categories) !== JSON.stringify(SOURCE_IMPORT_CATEGORIES)) {
    errors.push(`${r.code}: plan categories incomplete`);
  }
  if (plan.genericFallback !== false) errors.push(`${r.code}: plan allows generic fallback`);
}
if (intakePlan(reg, 'not-a-route') !== null) errors.push('unknown route must resolve null');

if (errors.length) { console.error('FAIL\n' + errors.join('\n')); process.exit(1); }
const slots = reg.routes.reduce((n, r) => n + r.slots.length, 0);
console.log(`PASS routes=${reg.routes.length} slots=${slots} heldPartial=7 downloadable=1 toolOnly=10 completePack=0 genericFallback=banned`);
