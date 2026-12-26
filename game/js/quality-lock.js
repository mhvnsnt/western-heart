/* Western Heart — QUALITY LOCK (owner 2026-12-24).
   Owner: why did quality drop, how does Tekken quality never drop, how keep
   it from happening, restore source quality, never drop, lock, bake?
   Answer: Tekken ships a fixed baked LOD chain per character + full-res
   textures with mip chains, selects LOD by screen size, and gates budgets
   in build — quality is a floor enforced by the pipeline, not a per-proof
   choice. Our drop was proof-script only (decimation/texture/flat shading);
   source GLBs and game were unchanged.
   Law: no proof/render/in-engine capture may go below QUALITY_FLOOR.
   assertQuality() FAILS the build/proof instead of shipping degraded work.
   Changing the floor needs an explicit owner instruction.
   Bake rule (owner approved-only): LOD chain + quality manifest/hash gate
   are baked into the APPROVED model package only (Rin approved candidate).
   Not-approved models (e.g. Zui) get manifest/runtime lock only — no model
   bake until owner approves them as bake candidates. Runtime effects
   (ooze/aura/particles) are never baked.
   — Muse Cape */
export const QUALITY_FLOOR = {
  locked: true,
  ownerInstructionRequired: true,
  // Proof/close-up render floor per fighter (source LOD0 stays full topology;
  // LOD selection by screen size may never go below screen coverage).
  proofTrisPerFighterMin: 350000,
  texturePx: 4096,          // base/normal/ORM at source resolution
  mipChain: true,           // full mip chain, bilinear/trilinear sampling
  normalMap: true,
  ormMap: true,             // metallic-roughness (G=rough, B=metal)
  perPixelInterpolation: true, // no flat per-triangle colour/normal
  ssaaMin: 2,               // supersampling or engine MSAA equivalent
  pointSplat: false,
  cardImage: false,
  // Seam law (owner 2026-12-24 black hemisphere line / texture squares):
  // decimation/LOD must be UV-seam-aware (cluster key includes UV cell +
  // normal octant + tangent sign; cross-seam merges = 0, gate FAILS else),
  // tangents must be source or MikkTSpace-computed from UV gradients
  // (never a default +X tangent), mip sampling trilinear.
  seamAwareDecimation: true,
  crossSeamMergesMax: 0,
  tangentSource: 'source-or-mikktspace-computed',
  trilinearMips: true,
  // In-engine GPU route is the runtime target; software proof is labelled
  // not in-engine and must still meet every floor above.
  runtimeRoute: 'in-engine-gpu',
};
// Baked LOD chain spec (Tekken method): LOD0 = source topology untouched,
// lower LODs baked once with measured error, selected by screen height.
// A LOD may only be used when its projected error is sub-pixel at that size.
export const LOD_CHAIN = [
  { lod: 0, targetTris: null, note: 'source topology, never decimated in place' },
  { lod: 1, targetTris: 420000, minScreenHeightPx: 540, note: 'close-up / opening / cutscene' },
  { lod: 2, targetTris: 150000, minScreenHeightPx: 270, note: 'fight framing' },
  { lod: 3, targetTris: 50000, minScreenHeightPx: 0, note: 'far / crowd / background only' },
];
export function lodForScreenHeight(px) {
  for (const l of LOD_CHAIN.slice(1)) if (px >= l.minScreenHeightPx) return l;
  return LOD_CHAIN.at(-1);
}
// Bake registry: approved package bake vs manifest/runtime-only.
export const BAKE_REGISTRY = {
  rin: { approvedCandidate: true, approvedBase: true, bake: 'APPROVED BASE baked GLB parts + quality-manifest-v5/hash gate (owner perfect 2026-12-24; jaw fix baked, supersedes 7c463ee8)',
         manifest: 'roster/rin/source/rin-quality-manifest.json' },
  zui: { approvedCandidate: true, approvedBase: true, bake: 'APPROVED baked GLB parts + quality-manifest-v3/hash gate (owner perfect 2026-12-24; MikkTSpace tangent baked)',
         manifest: 'roster/zui/source/zui-quality-manifest.json',
         note: 'tangent-less source 471ebf9c superseded, never go back' },
};
// PERMANENT PIPELINE LAW (owner 2026-12-24, all games/projects): texture
// failure never again. Breaking exporter identified: OUR hand-tooled proof
// exporter (build_*_proof.py legacy vertex-cluster decimator keyed on
// position only + default +X tangent) — NOT the Tripo/source exporter, NOT
// a decrypter/importer: source GLBs/textures measured clean (Rin source
// TANGENT+TEXCOORD_0 present, approved sha256 unchanged; Zui TANGENT absent
// in source, handled by MikkTSpace). Industry-standard top commercial/retail
// pipeline only: meshoptimizer simplify_with_attributes (UV/normal/tangent
// weighted, LOCK_BORDER), MikkTSpace tangents, glTF 2.0 standard material/
// texture handling, trilinear mips. Hand-tooled decimator, position-only
// vertex merging and default tangents are BANNED; gate FAILS them.
export const PIPELINE_LAW = {
  locked: true, ownerInstructionRequired: true, permanent: true,
  lodTool: 'meshoptimizer simplify_with_attributes LOCK_BORDER',
  tangentTool: 'source-or-mikktspace',
  format: 'glTF 2.0 standard',
  banned: ['handtooled-vertex-cluster-decimator','position-only-vertex-merge',
           'default-tangent','per-vertex-texture-sampling','flat-shading-proof'],
  breakingExporter: 'hand-tooled proof exporter legacy cluster decimator + default tangent (ours); source/Tripo exporter, decrypter and importer measured clean',
};
// DEFECT TOOL LAW (owner 2026-12-24): industry-standard commercial/retail
// tools only, no hand-tooled/shortcut defect fixes. Reusable defect tool
// pulled/wired anytime: tools/defect/prim-boundary-crack.py (meshoptimizer
// decode, segmentation region-grow, Laplacian smooth-weights). Locked +
// baked into pipeline gate: prim-boundary dark strip / sharp jaw-weight
// edge / mouth-tongue colour deviation FAIL assertQuality, no regress.
export const DEFECT_TOOL_LAW = {
  locked: true, ownerInstructionRequired: true, permanent: true,
  tool: 'tools/defect/prim-boundary-crack.py',
  standards: ['meshoptimizer','glTF 2.0','segmentation region-grow','Laplacian smooth-weights'],
  banned: ['handtooled-defect-fix','paint-over-crack','proof-only-hide'],
  primBoundaryZoneDarkMax: 0.02,
  jawWeightEdgeDeltaMax: 0.15,
  coincidentWeightSpreadMax: 0.02,
  mouthTongueColourLock: {
    oralCavity: [0.003,0.003,0.005,1], mouthSock: [0.004,0.004,0.006,1],
    tongue: [0.07,0.07,0.08,1], tongueRoughness: 0.08, tongueClearcoat: 0.9,
    uvula: [0.03,0.03,0.035,1],
  },
};
export function assertQuality(m) {
  const fail = (msg) => { throw new Error('QUALITY GATE FAIL: ' + msg); };
  if (!m) fail('no measurement');
  if (m.proofTrisPerFighter < QUALITY_FLOOR.proofTrisPerFighterMin)
    fail(`proof tris/fighter ${m.proofTrisPerFighter} < floor ${QUALITY_FLOOR.proofTrisPerFighterMin}`);
  if (m.texturePx < QUALITY_FLOOR.texturePx)
    fail(`texture ${m.texturePx}px < floor ${QUALITY_FLOOR.texturePx}px`);
  if (m.ssaa < QUALITY_FLOOR.ssaaMin) fail(`ssaa ${m.ssaa} < floor ${QUALITY_FLOOR.ssaaMin}`);
  for (const k of ['mipChain', 'normalMap', 'ormMap', 'perPixelInterpolation'])
    if (!m[k]) fail(k + ' required');
  if (m.pointSplat) fail('point-splat proof banned');
  if (m.cardImage) fail('card-image proof banned');
  if (m.seamAwareDecimation === false) fail('seam-aware decimation required');
  if ((m.crossSeamMerges ?? 0) > QUALITY_FLOOR.crossSeamMergesMax)
    fail(`cross-seam merges ${m.crossSeamMerges} > 0 (hemisphere-line defect)`);
  if (m.tangentSource === 'default') fail('default tangent banned; source or MikkTSpace-computed required');
  if (m.trilinearMips === false) fail('trilinear mip sampling required');
  if (m.decimator && PIPELINE_LAW.banned.includes(m.decimator))
    fail('banned hand-tooled decimator: ' + m.decimator + '; use ' + PIPELINE_LAW.lodTool);
  if (m.lodTool && m.lodTool !== PIPELINE_LAW.lodTool)
    fail('LOD tool must be ' + PIPELINE_LAW.lodTool + ', got ' + m.lodTool);
  if (m.tangentTool && !['source','mikktspace','source-or-mikktspace'].includes(m.tangentTool))
    fail('tangent tool must be source/MikkTSpace, got ' + m.tangentTool);
  if ((m.primBoundaryZoneDarkFraction ?? 0) > DEFECT_TOOL_LAW.primBoundaryZoneDarkMax)
    fail(`prim-boundary dark strip ${m.primBoundaryZoneDarkFraction} > ${DEFECT_TOOL_LAW.primBoundaryZoneDarkMax} (jaw crack defect); run ${DEFECT_TOOL_LAW.tool}`);
  if ((m.jawWeightEdgeDeltaMax ?? 0) > DEFECT_TOOL_LAW.jawWeightEdgeDeltaMax)
    fail(`jaw weight edge delta ${m.jawWeightEdgeDeltaMax} > ${DEFECT_TOOL_LAW.jawWeightEdgeDeltaMax} (jaw crease/crack); smooth weights via ${DEFECT_TOOL_LAW.tool}`);
  if ((m.coincidentWeightSpreadMax ?? 0) > DEFECT_TOOL_LAW.coincidentWeightSpreadMax)
    fail(`coincident duplicate-vertex weight spread ${m.coincidentWeightSpreadMax} > ${DEFECT_TOOL_LAW.coincidentWeightSpreadMax} (jaw slit/crack under rotation); weld weights via ${DEFECT_TOOL_LAW.tool}`);
  if (m.defectFix && DEFECT_TOOL_LAW.banned.includes(m.defectFix))
    fail('banned hand-tooled defect fix: ' + m.defectFix);
  if (m.mouthTongueColour) {
    const L = DEFECT_TOOL_LAW.mouthTongueColourLock;
    for (const k of ['oralCavity','mouthSock','tongue','uvula'])
      if (m.mouthTongueColour[k] && JSON.stringify(m.mouthTongueColour[k]) !== JSON.stringify(L[k]))
        fail(`mouth/tongue colour lock deviation ${k}: ${m.mouthTongueColour[k]} != locked ${L[k]}`);
  }
  return true;
}
// Universal quality lock — Western Heart, all 83 fighters (Madelyn test rig excluded).
// Tekken 8 method: authored LODs + GPU realtime render + texture streaming +
// fixed quality budgets. Hero stays source quality; background scales first.
// No silent decimation/texture downscale in game or proof. Owner instruction
// required to change floors. Runtime ooze/aura/liquid/particles never baked.
export const QUALITY_LOCK = Object.freeze({
  denominator: 83, excludedTestRig: 'madelyn',
  heroLod0SourceRatio: 1.0,        // LOD0 = 100% source topology, always
  proofHeroMinSourceRatio: 0.5,    // proof hero >=50% source tris or full GPU/in-engine
  textureHeroMinPx: 2048, anisotropyMin: 8,
  pointSplatAllowed: false, cardImageAllowed: false,
  silentDecimationAllowed: false, silentTextureDownscaleAllowed: false,
  backgroundScalesBeforeHero: true, lodByDistanceOnly: true,
  bakeApprovedFixedOnly: true,
  runtimeNotBaked: Object.freeze(['ooze','aura','liquid_fx','particles']),
});
export function lodForDistance(distanceM, screenHeightRatio=1){
  // Distance/screen-size only — never frame-rate panic decimation of hero.
  if (screenHeightRatio>=0.35 || distanceM<=6) return 'LOD0_source_100pct';
  if (screenHeightRatio>=0.15 || distanceM<=14) return 'LOD1_distance_only';
  return 'LOD2_distance_only';
}
export function validateQuality({id,srcTris,renderTris,textureMaxPx,pointSplat=false,cardImage=false,proof=false}={}){
  const fails=[];
  if(pointSplat) fails.push('point-splat banned');
  if(cardImage) fails.push('card image banned');
  if(srcTris && renderTris){
    const ratio=renderTris/srcTris, floor=proof?QUALITY_LOCK.proofHeroMinSourceRatio:QUALITY_LOCK.heroLod0SourceRatio;
    if(ratio<floor) fails.push(`${id||'model'} tris ratio ${ratio.toFixed(4)} < floor ${floor} (${renderTris}/${srcTris})`);
  }
  if(textureMaxPx && textureMaxPx<QUALITY_LOCK.textureHeroMinPx) fails.push(`texture ${textureMaxPx}px < ${QUALITY_LOCK.textureHeroMinPx}px floor`);
  return {pass:fails.length===0,fails};
}
export function assertNoQualityDrop(sample){ const r=validateQuality(sample); if(!r.pass) throw new Error('QUALITY LOCK FAIL: '+r.fails.join('; ')); return r; }
export function bakeGate(fighter){
  // Bake LOD chain + quality manifest/hash into approved/fixed package only.
  return fighter?.bakeAllowed===true
    ? {bake:true,package:['LOD0_source','LOD1','LOD2','quality_manifest','hash_gate','skeleton_weights','pbr_source']}
    : {bake:false,queue:fighter?.queue||'fix_first_no_bake',reason:'not fully approved/fixed — fix/audit/verdict first, runtime lock still applies'};
}
