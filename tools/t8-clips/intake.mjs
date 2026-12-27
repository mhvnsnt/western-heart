#!/usr/bin/env node
// Tekken 8 clip intake — one batch count/hash of an owned-PC extract.
// Usage: node tools/t8-clips/intake.mjs <extract-dir> [--out manifest.json]
// Scans recursively, classifies by extension, hashes every file, refuses
// key-like files, unknown extensions stay UNMAPPED. Copies nothing.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, relative } from 'node:path';

const dir = process.argv[2];
if (!dir) { console.error('usage: intake.mjs <extract-dir> [--out manifest.json]'); process.exit(2); }
const outIdx = process.argv.indexOf('--out');
const out = outIdx > 0 ? process.argv[outIdx + 1] : null;

const KIND = {
  '.psa': 'animation', '.anim': 'animation', '.uasset': 'ue-asset', '.uexp': 'ue-asset',
  '.json': 'data', '.bin': 'data', '.tkmod': 'moveset', '.pak': 'archive',
  '.gltf': 'mesh-skeleton', '.glb': 'mesh-skeleton', '.psk': 'mesh-skeleton', '.fbx': 'mesh-skeleton',
  '.png': 'texture', '.dds': 'texture', '.wav': 'audio', '.wem': 'audio', '.bnk': 'audio',
};
const KEYLIKE = /(aes|key|password|secret|token|credential)/i;

const files = [];
const walk = (d) => {
  for (const name of readdirSync(d).sort()) {
    const p = join(d, name);
    if (statSync(p).isDirectory()) walk(p); else files.push(p);
  }
};
walk(dir);

const manifest = { schema: 'wh-t8-clips-intake/1', signature: '— Muse Cape', sourceDir: dir,
  totals: { files: 0, bytes: 0, byKind: {}, unmapped: 0, refusedKeylike: 0 }, files: [] };
for (const p of files) {
  const rel = relative(dir, p);
  if (KEYLIKE.test(rel)) { manifest.totals.refusedKeylike++; continue; }
  const buf = readFileSync(p);
  const kind = KIND[extname(p).toLowerCase()] || 'UNMAPPED';
  manifest.files.push({ path: rel, kind, bytes: buf.length,
    sha256: createHash('sha256').update(buf).digest('hex') });
  manifest.totals.files++; manifest.totals.bytes += buf.length;
  manifest.totals.byKind[kind] = (manifest.totals.byKind[kind] || 0) + 1;
  if (kind === 'UNMAPPED') manifest.totals.unmapped++;
}
const text = JSON.stringify(manifest, null, 2) + '\n';
if (out) writeFileSync(out, text);
console.log(`t8-clips intake files=${manifest.totals.files} bytes=${manifest.totals.bytes} unmapped=${manifest.totals.unmapped} refusedKeylike=${manifest.totals.refusedKeylike} kinds=${JSON.stringify(manifest.totals.byKind)}`);
