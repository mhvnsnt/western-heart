// Fetch the large downloadable payloads that are deliberately not vendored,
// verifying pinned SHA-256 before writing. Mixamo raw files are refused:
// packed-only, never committed, never redistributed. — Muse Cape
// Usage: node tools/downloadable-toolprep-20261226/fetch-cc0.mjs <outDir> [kaykit|quaternius|cmu|all]
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ITEMS = {
  kaykit: {
    file: 'Knight.glb',
    url: 'https://raw.githubusercontent.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0/672074b73ba276876a19e8816ecdc5241817ab47/addons/kaykit_character_pack_adventures/Characters/gltf/Knight.glb',
    bytes: 3659532,
    sha256: '60428e3abc09ba83e595d256e3af8c5c976b46cdae599f0802fc82b4a3445168',
    license: 'CC0-1.0 (Kay Lousberg)',
  },
  quaternius: {
    file: 'ultimate_animated_character_pack_by_quaternius.zip',
    url: 'https://opengameart.org/sites/default/files/ultimate_animated_character_pack_by_quaternius.zip',
    bytes: 48430012,
    sha256: '0295062cbc72da52ee804f39ac38694901a40458011f9b2638fc7ef13ed509da',
    license: 'CC0-1.0 (Quaternius)',
  },
  cmu: {
    file: '13_17.bvh',
    url: 'https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/master/data/013/13_17.bvh',
    bytes: 3675245,
    sha256: '5eba9811c5031d661f013e7269233c21878a9b70be0a1a4bed49baaec0161634',
    license: 'CMU free-for-all-uses (not CC0); no direct resale; notice mocap.cs.cmu.edu NSF EIA-0196217',
  },
};

const outDir = process.argv[2];
const which = (process.argv[3] || 'all').toLowerCase();
if (!outDir) { console.error('usage: fetch-cc0.mjs <outDir> [kaykit|quaternius|cmu|all]'); process.exit(2); }
if (which === 'mixamo') {
  console.error('REFUSED: Mixamo is packed-only. Download with an Adobe ID and pack into the game build; never commit or redistribute raw FBX.');
  process.exit(2);
}
mkdirSync(outDir, { recursive: true });
for (const [name, item] of Object.entries(ITEMS)) {
  if (which !== 'all' && which !== name) continue;
  const res = await fetch(item.url);
  if (!res.ok) { console.error(`${name}: HTTP ${res.status} ${item.url}`); process.exit(1); }
  const buf = Buffer.from(await res.arrayBuffer());
  const sha = createHash('sha256').update(buf).digest('hex');
  if (buf.length !== item.bytes || sha !== item.sha256) {
    console.error(`${name}: hash/size mismatch got ${buf.length} ${sha} want ${item.bytes} ${item.sha256}; not written`);
    process.exit(1);
  }
  writeFileSync(join(outDir, item.file), buf);
  console.log(`OK ${name} ${item.file} ${buf.length} bytes sha256 verified license=${item.license}`);
}
