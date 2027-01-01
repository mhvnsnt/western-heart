// Source-import wiring for the 18 routes (2026-12-26). — Muse Cape
// Every route gets the same six intake slots (character, animation, arena,
// materials, audio/facial, code/system). Bytes only ever come from a
// readable owned install, a provenance community export, or a licensed
// downloadable source. Missing bytes stay UNMAPPED explicit; a generic
// fallback for a named fighter is banned and fails validation.
export const SOURCE_IMPORT_CATEGORIES = [
  'character-mesh-rig',
  'animation-moves',
  'arena-stage',
  'materials-textures',
  'audio-voice-facial',
  'code-system-data',
];

const EXT_CATEGORY = new Map([
  ['.glb', 'character-mesh-rig'], ['.gltf', 'character-mesh-rig'],
  ['.fbx', 'character-mesh-rig'], ['.psk', 'character-mesh-rig'],
  ['.gmd', 'character-mesh-rig'], ['.g1m', 'character-mesh-rig'],
  ['.mesh', 'character-mesh-rig'], ['.xfbin', 'character-mesh-rig'],
  ['.psa', 'animation-moves'], ['.bvh', 'animation-moves'],
  ['.gmt', 'animation-moves'], ['.g1a', 'animation-moves'],
  ['.motbin', 'animation-moves'], ['.orl', 'animation-moves'],
  ['.ord', 'animation-moves'],
  ['.umap', 'arena-stage'], ['.uasset', 'arena-stage'],
  ['.png', 'materials-textures'], ['.dds', 'materials-textures'],
  ['.tga', 'materials-textures'], ['.tex', 'materials-textures'],
  ['.mdf2', 'materials-textures'], ['.g1t', 'materials-textures'],
  ['.wav', 'audio-voice-facial'], ['.ogg', 'audio-voice-facial'],
  ['.wem', 'audio-voice-facial'], ['.bnk', 'audio-voice-facial'],
  ['.json', 'code-system-data'], ['.bin', 'code-system-data'],
  ['.dat', 'code-system-data'], ['.par', 'code-system-data'],
  ['.pak', 'code-system-data'], ['.cpk', 'code-system-data'],
]);

export function classifyExtractFile(path) {
  const lower = String(path).toLowerCase();
  const dot = lower.lastIndexOf('.');
  if (dot < 0) return 'UNMAPPED';
  return EXT_CATEGORY.get(lower.slice(dot)) || 'UNMAPPED';
}

export function validateSourceImport18(reg) {
  const errors = [];
  const routes = reg.routes || [];
  if (routes.length !== 18) errors.push(`routes=${routes.length} want 18`);
  const byStatus = {};
  let slots = 0;
  for (const r of routes) {
    byStatus[r.status] = (byStatus[r.status] || 0) + 1;
    if (!r.code || !r.intakeDir || !r.whReskinTargets?.length) {
      errors.push(`${r.code || '?'}: code/intakeDir/reskin targets required`);
    }
    if (r.status === 'tool-only-owned-pc' && r.bytesStatus !== 'owed-owned-pc') {
      errors.push(`${r.code}: tool-only route must stay owed-owned-pc until bytes land`);
    }
    const cats = (r.slots || []).map((s) => s.category);
    if (JSON.stringify(cats) !== JSON.stringify(SOURCE_IMPORT_CATEGORIES)) {
      errors.push(`${r.code}: slots must be the six intake categories in order`);
    }
    for (const s of r.slots || []) {
      slots += 1;
      if (s.genericFallback !== false) errors.push(`${r.code}/${s.category}: generic fallback banned`);
      if (s.unmappedExplicit !== true) errors.push(`${r.code}/${s.category}: UNMAPPED must stay explicit`);
    }
  }
  if (byStatus['held-partial'] !== 7) errors.push(`held-partial=${byStatus['held-partial']} want 7`);
  if (byStatus.downloadable !== 1) errors.push(`downloadable=${byStatus.downloadable} want 1`);
  if (byStatus['tool-only-owned-pc'] !== 10) errors.push(`tool-only=${byStatus['tool-only-owned-pc']} want 10`);
  if (slots !== 108) errors.push(`slots=${slots} want 108`);
  if (reg.denominators?.completeConvertedPackInHand !== 0) {
    errors.push('completeConvertedPackInHand must stay 0 until a full pack is proven');
  }
  if (reg.companionRoute?.countedIn18 !== false) errors.push('companion route must not inflate the 18');
  const scrubbed = JSON.stringify(reg);
  if (/0x[0-9a-fA-F]{32,}/.test(scrubbed)) errors.push('long hex key-like value recorded; keys are banned');
  if (/\bAES key\s*[:=]/i.test(scrubbed)) errors.push('AES key assignment recorded; keys are banned');
  return errors;
}

export function intakePlan(reg, code) {
  const route = (reg.routes || []).find((r) => r.code === code);
  if (!route) return null;
  return {
    code: route.code,
    intakeDir: route.intakeDir,
    reskinTargets: route.whReskinTargets,
    categories: route.slots.map((s) => s.category),
    nextAutomaticStage: route.nextAutomaticStage,
    ownerTap: route.ownerTap,
    genericFallback: false,
  };
}

export default validateSourceImport18;
