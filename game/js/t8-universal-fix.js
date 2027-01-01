// — Muse Cape
// Tekken 8 community pull + universal model-fix law (2026-12-26).
// Plain truth encoded as a gate: community TOOLS exist and are maintained;
// a complete, already-decrypted/extracted/decoded Tekken 8 asset pack in
// Western Heart custody does NOT. And even with T8 bytes, a T8 skeleton
// does not auto-fix a custom Western Heart body — weights live on OUR
// topology, so transfer/retarget + audit per body is still required.
// What IS universal: one batch audit/repair pipeline for all 83 fighters.

export const T8_HELD = Object.freeze({
  frameDataChars: { held: 43, of: 43, moves: 6676, source: 'wavu CC0' },
  movesetExportChars: { heldNamed: ['king','bryan','jin','heihachi','shaheen','yoshimitsu','asuka'], screwCombosPackChars: 24, of: 43 },
  clipMapsWhFighters: 8,
  communityPiecesAssets: 26,
  nameKeys: 45716,
  meshes: 0, fightClipBytes: 0, cutsceneClipBytes: 0, rigsSkeletons: 0,
  arenas: 0, facialLipSync: 0, voice: 0, materialsTextures: 0,
});

export const T8_COMMUNITY_TOOLS = Object.freeze([
  { id: 'fmodel', name: 'FModel', url: 'https://github.com/4sval/FModel',
    does: 'browse/export UE5 pak/utoc/ucas, JSON paths, AnimSequence PSA, textures',
    needs: 'readable owned PC install (+ AES key JSON for encrypted archives)' },
  { id: 'umodel-t8', name: 'umodel (T8 build) + Ryn glTF plugin', url: 'https://github.com/CDDTreborn/Tekken-8-Resources/wiki/',
    does: 'skeletal mesh glTF export with ALL weights per vertex (PSK caps at 4 -> neck seams)',
    needs: 'readable owned PC install; /Game/Character/Item/model/' },
  { id: 'tkmovesets2', name: 'TKMovesets2', url: 'https://github.com/Kiloutre/TKMovesets',
    does: 'extract/import/edit T7+T8 movesets incl. camera/face/hand anim flags, live edit',
    needs: 'game running on PC with characters loaded (memory-based)' },
  { id: 'tkdata-loader', name: 'Polaris TKDataModLoader/Editor', url: 'https://github.com/umin135/Polaris_TKDataModLoader',
    does: 'tkdata.bin movesets/character list/customization injection at runtime',
    needs: 'owned PC install Polaris/Content/Binary/pak/tkdata.bin' },
  { id: 'polaris-project', name: 'Polaris-Project (UE5.2 custom)', url: 'https://github.com/peek6/Polaris-Project',
    does: 'repack mods / Json2DA against T8 skeleton+material instances',
    needs: 'UE5.2 custom engine + exported JSONs' },
]);

// Why T8 bytes alone cannot universal-fix WH models.
export const UNIVERSAL_FIX_TRUTH = Object.freeze({
  t8SkeletonFixesCustomBodyAutomatically: false,
  reasons: [
    'skin weights are per-vertex on OUR topology (Slice/Dorowani/Charger are not Tekken bodies)',
    'bind pose, proportions, facing axis and joint pivots differ per WH model',
    'non-humanoid bodies need extra/moved joints no T8 skeleton has',
    'what T8 gives: reference skeleton, all-weights example, animations to retarget, moveset graphs',
  ],
  universalPart: 'one batch audit->repair->retarget->proof pipeline run over all 83, not per-character hand work',
});

export const UNIVERSAL_FIX_STAGES = Object.freeze([
  { id: 'audit', automatic: true, checks: ['zero-mass core joints','side bleed','weight-sum','IBM/bind reconstruction','facing axis','TANGENT present','trailing-byte hygiene'] },
  { id: 'repair', automatic: true, checks: ['pivot refit to measured landmarks','segment-distance side-gated reweight','IBM recompute','topology/UV/texture hash-preserved'] },
  { id: 'retarget', automatic: true, checks: ['bone-role map','held T7 clips now, T8 clips when bytes land','opponent reaction pairs'] },
  { id: 'proof', automatic: true, checks: ['stance+attack clip render','strain gate','owner eye verdict per fighter'] },
  { id: 'source-bytes', automatic: false, checks: ['readable owned PC T8 install or provenance community export'] },
]);

export function summarizeT8UniversalFix() {
  return {
    frameHeld: `${T8_HELD.frameDataChars.held}/${T8_HELD.frameDataChars.of}`,
    assetBytesHeld: T8_HELD.meshes + T8_HELD.fightClipBytes + T8_HELD.rigsSkeletons + T8_HELD.arenas,
    tools: T8_COMMUNITY_TOOLS.length,
    automaticStages: UNIVERSAL_FIX_STAGES.filter(s => s.automatic).length,
    totalStages: UNIVERSAL_FIX_STAGES.length,
    autoFixCustomBody: UNIVERSAL_FIX_TRUTH.t8SkeletonFixesCustomBodyAutomatically,
  };
}

export function assertUniversalFixClaim(claim) {
  if (claim?.t8FullyExtractedInHand) throw new Error('FAIL: T8 meshes/clips/rigs/arenas bytes held 0 — not fully extracted in hand');
  if (claim?.t8SkeletonAutoFixesCustomBody) throw new Error('FAIL: weights live on WH topology; transfer/retarget+audit per body required');
  if (claim?.genericFallbackMove) throw new Error('FAIL: generic fallback banned; missing bytes stay UNMAPPED explicit');
  return true;
}
