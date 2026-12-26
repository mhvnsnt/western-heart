/* Western Heart — BAKED MODEL LOCK (owner perfect 2026-12-24).
   Rin jaw-crack candidate is the new APPROVED BASE; Zui quality/seam/
   tangent bake approved from the same perfect verdict. Baked GLBs ship
   as split parts (concat byte-identical, sha256 gate below) so no
   single file exceeds repo limits. Runtime ooze/aura never baked.
   Never regress to: Rin approved-combined 7c463ee8 (pre-jaw-fix),
   Rin v2 card/model, Zui tangent-less source 471ebf9c, hand-tooled
   decimator/default tangent (quality-lock PIPELINE_LAW).
   — Muse Cape */
export const BAKED_MODELS = {
  'rin-body': {
    character: 'rin', approvedBase: true, ownerVerdict: 'perfect 2026-12-24',
    partBase: '../roster/rin/source/rin-approved-baked.glb.part',
    partCount: 30, bytes: 297668788,
    sha256: 'eb17f233411b971ca8ff92cc8266bd7884dd58caa839073f79e7d491445de0cc',
    supersedesSha256: '7c463ee8d7ff1c526ca385912f2d59b70b6382afcec9a310de915a4c1616b47b',
    manifest: 'roster/rin/source/rin-quality-manifest.json',
    baked: ['jaw-crack weld-weights coincident spread 0.9843->0',
      'Laplacian smooth-weights jaw edge 0.7098->0.0984',
      'mouth-bag inset 5mm clearance','mouth/tongue colour lock exact',
      'source tangents + 4096 PBR + seam-aware LOD law'],
  },
  'zui-attire1': {
    character: 'zui', approvedBase: true, ownerVerdict: 'perfect 2026-12-24',
    partBase: '../roster/zui/source/zui-baked.glb.part',
    partCount: 6, bytes: 56935920,
    sha256: '6925308e8576cfa96d6c0ecb1844d43f07b03813cc9033b3efa1de55ec7ae378',
    supersedesSha256: '471ebf9c98406206d5a6f6ca81310d4f8cefcc55ca2be9ea8084afa9e5281b57',
    manifest: 'roster/zui/source/zui-quality-manifest.json',
    baked: ['MikkTSpace TANGENT attribute baked into GLB (was absent)',
      'seam-aware LOD law cross-seam merges 0','source topology/textures untouched'],
  },
};
export const RIN_CARD_LOCK = {
  locked: true, ownerInstructionRequired: true,
  defaultPortrait: 'assets/portraits/rin.png',
  defaultSource: 'first picture Rin zoom head (jaw-crack proof), exact crop, byte-identical, no resample',
  defaultSha256: 'b0f20e20e2bf30ec6e5a2ff69dd8ed98c791141c4124e71335068768988c0076',
  defaultSize: [860, 880],
  alternatePortrait: 'assets/portraits/rin-alt-old-v2.png',
  alternateLabel: 'old v2 seated card, secondary alternate only',
  alternateSha256: '722872825d513a53b858811fab501320232dc6840717cee59ca195dfbf9125e0',
};
export function bakedPartUrls(id) {
  const m = BAKED_MODELS[id]; if (!m) return null;
  return Array.from({ length: m.partCount },
    (_, i) => m.partBase + String(i).padStart(2, '0'));
}
