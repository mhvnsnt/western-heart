// Intake scanner for extracted source files (2026-12-26). — Muse Cape
// Usage:
//   node tools/source-import-18/intake.mjs <route-code> <extracted-dir> [--copy]
// Scans an extractor output folder from a readable owned install (or a
// provenance community export), hashes every file, classifies it into one
// of the six intake categories, and prints a manifest. With --copy the
// files are copied into game/assets/source-import-18/<route>/<category>/
// and the manifest is written beside them. Unknown extensions stay
// UNMAPPED explicit; nothing is renamed into a generic fallback, and
// key-like filenames are refused so no decryption key enters the repo.
import { readdirSync, statSync, readFileSync, mkdirSync, copyFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, basename, dirname } from 'node:path';
import { classifyExtractFile } from '../../game/js/source-import-18.js';

const [code, dir] = process.argv.slice(2);
const copy = process.argv.includes('--copy');
if (!code || !dir) {
  console.error('usage: intake.mjs <route-code> <extracted-dir> [--copy]');
  process.exit(2);
}
const reg = JSON.parse(readFileSync(new URL('../../game/data/source-import-18-20261226.json', import.meta.url), 'utf8'));
const route = reg.routes.find((r) => r.code === code);
if (!route) { console.error(`unknown route code ${code}`); process.exit(2); }

function walk(d) {
  const out = [];
  for (const name of readdirSync(d)) {
    const p = join(d, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

const files = [];
for (const p of walk(dir)) {
  const name = basename(p);
  if (/key|aes|decrypt/i.test(name) && /\.(txt|json|ini)$/i.test(name)) {
    console.error(`refused key-like file, not recorded: ${name}`);
    continue;
  }
  const buf = readFileSync(p);
  files.push({
    name,
    category: classifyExtractFile(name),
    bytes: buf.length,
    sha256: createHash('sha256').update(buf).digest('hex'),
    sourcePath: p,
  });
}
const manifest = {
  route: code,
  reskinTargets: route.whReskinTargets,
  genericFallback: false,
  files: files.map(({ sourcePath, ...rest }) => rest),
  unmapped: files.filter((f) => f.category === 'UNMAPPED').map((f) => f.name),
  signature: '— Muse Cape',
};
if (copy) {
  for (const f of files) {
    if (f.category === 'UNMAPPED') continue;
    const dest = join(route.intakeDir, f.category, f.name);
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(f.sourcePath, dest);
  }
  mkdirSync(route.intakeDir, { recursive: true });
  writeFileSync(join(route.intakeDir, 'intake-manifest.json'), JSON.stringify(manifest, null, 1));
}
console.log(JSON.stringify(manifest, null, 1));
console.log(`intake ${code}: files=${files.length} unmapped=${manifest.unmapped.length} copy=${copy}`);
