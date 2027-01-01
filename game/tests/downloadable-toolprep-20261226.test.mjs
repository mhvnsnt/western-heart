// node game/tests/downloadable-toolprep-20261226.test.mjs — Muse Cape
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { validateDownloadableToolprep } from '../js/downloadable-toolprep-20261226.js';

const reg = JSON.parse(readFileSync(new URL('../data/downloadable-toolprep-20261226.json', import.meta.url), 'utf8'));
const errors = validateDownloadableToolprep(reg);
let vendoredBytes = 0;
let vendoredFiles = 0;
for (const s of reg.downloadableSources) {
  for (const v of s.vendored || []) {
    const url = new URL('../../' + v.path, import.meta.url);
    if (!existsSync(url)) { errors.push(`missing vendored file ${v.path}`); continue; }
    const buf = readFileSync(url);
    const sha = createHash('sha256').update(buf).digest('hex');
    if (buf.length !== v.bytes) errors.push(`${v.path}: bytes ${buf.length} != registry ${v.bytes}`);
    if (sha !== v.sha256) errors.push(`${v.path}: sha256 mismatch`);
    vendoredBytes += buf.length;
    vendoredFiles += 1;
  }
}
// Vendored payload sanity: BVH header, FBX header. KayKit banned-unused: no payload.
const bvh = readFileSync(new URL('../../game/assets/downloadable-toolprep-20261226/cmu/143_23.bvh', import.meta.url), 'utf8');
if (!bvh.startsWith('HIERARCHY') || !/Frames:\s*815/.test(bvh)) errors.push('cmu BVH header/frames unexpected');
const fbx = readFileSync(new URL('../../game/assets/downloadable-toolprep-20261226/quaternius/BaseCharacter.fbx', import.meta.url));
if (!fbx.subarray(0, 20).toString('latin1').includes('Kaydara FBX Binary')) errors.push('quaternius FBX header unexpected');
if (reg.downloadableSources.some((s) => /kaykit/i.test(s.id))) errors.push('KayKit banned-unused must not be a downloadable source');
const toolBytes = reg.toolRoutes.reduce((n, r) => n + r.bytesHeld, 0);
if (errors.length) { console.error('FAIL\n' + errors.join('\n')); process.exit(1); }
console.log(`PASS downloadable=${reg.downloadableSources.length} toolRoutes=${reg.toolRoutes.length} vendoredFiles=${vendoredFiles} vendoredBytes=${vendoredBytes} toolBytesHeld=${toolBytes} mixamoRawBytes=0`);
