/* game/js/texture-gate.js — PERMANENT textureless/stale model gate.
 * Muse Fringe, 2026-12-31 (owner: permanently fix for ALL models, never again).
 *
 * Root failure (Ryusan white glow, PR #2268): a stale textureless bucket
 * copy won over the textured repo model, and the material gate's
 * authoredFlat() pale-colour pass called it authored. PR #2268 rejected a
 * candidate only when EVERY mesh was textureless AND another candidate
 * remained — the last candidate was always accepted, partial strips
 * passed, donor-resolved models (correctly textureless in-file) were
 * rejected, stages/parts/weapons had no check at all, and unchecked bytes
 * were written to the persistent cache before any verdict.
 *
 * This module is the one verdict every model loader must use:
 *   - Expectation comes from the generated registry
 *     (game/js/model-texture-expectations.js, built by
 *     tools/assets/texture_gate.mjs from the repo GLBs + explicit
 *     exemptions), NEVER from guessing at a candidate's colours.
 *   - 'texture'          candidate must carry at least minTextured
 *                        base-colour-mapped mesh-materials.
 *   - 'vertex-color'     candidate must carry non-white COLOR_0 (or maps).
 *                        All-white COLOR_0 is NOT colour (Ryusan's repo
 *                        file is white COLOR_0 + textures; stripped of
 *                        textures it has no colour left).
 *   - 'authored-flat' / 'authored-silhouette' / 'runtime-tinted'
 *                        explicit registry exemptions: textureless is
 *                        the authored look, accepted on purpose.
 *   - 'donor-texture'    in-file textureless by design; textures are
 *                        resolved from the donor model at ingest
 *                        (material-status.js). Accepted, flagged.
 *   - 'quarantined'      never loads (material gate quarantine).
 *   - unknown path       textureless candidate is REJECTED. A served
 *                        path with no registry entry is a CI failure
 *                        (test/texture-gate.test.mjs), not a runtime
 *                        guess. Textured unknown candidates still load
 *                        so a registry lag cannot white-out a fighter.
 *   - The last candidate gets NO free pass. If every candidate fails,
 *     loaders throw TextureGateError naming the model, every candidate
 *     and every reason — fail loud / labelled placeholder, never a
 *     silently white-glowing model.
 * Pure module: no three.js import, unit-testable in Node.
 */

export class TextureGateError extends Error {
  constructor(message, details = {}) {
    super(message);
    this.name = 'TextureGateError';
    this.textureGate = true; // non-retryable: same candidates, same verdict
    this.details = details;
  }
}

/* Does a geometry colour attribute carry actual colour? Samples the
 * attribute; all-white / all-grey-white COLOR_0 (the exporter default
 * that made Ryusan glow) does not count. */
export function colorAttributeCarriesColour(attr) {
  if (!attr || !attr.count) return false;
  const itemSize = attr.itemSize || 3;
  const arr = attr.array;
  const get = typeof attr.getX === 'function'
    ? (i, c) => [attr.getX(i), attr.getY(i), attr.getZ(i)][c]
    : arr ? (i, c) => arr[i * itemSize + c] : null;
  if (!get) return true; // attribute exists but unreadable here: assume authored
  const step = Math.max(1, Math.floor(attr.count / 512));
  for (let i = 0; i < attr.count; i += step) {
    const r = get(i, 0), g = get(i, 1), b = get(i, 2);
    if (r == null || g == null || b == null) continue;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    // Colour = saturation, or a value clearly below white/grey default.
    if (mx - mn > 0.03 || mx < 0.75) return true;
  }
  return false;
}

/* Scene statistics over mesh-materials (one count per material slot,
 * matching glTF primitive counts closely enough for expectation ratios). */
export function sceneTextureStats(gltf) {
  const stats = {
    meshes: 0, materials: 0, textured: 0, vertexColor: 0, textureless: 0,
  };
  const scene = gltf && (gltf.scene || gltf);
  if (!scene || typeof scene.traverse !== 'function') return stats;
  scene.traverse((o) => {
    if (!o || !o.isMesh) return;
    stats.meshes++;
    const colorAttr = o.geometry && o.geometry.attributes
      ? o.geometry.attributes.color : null;
    const vc = !!(colorAttr && colorAttributeCarriesColour(colorAttr));
    for (const m of [].concat(o.material || [])) {
      if (!m) { stats.materials++; stats.textureless++; continue; }
      stats.materials++;
      // A map whose image never decoded is not a texture.
      if (m.map && (m.map.image || m.map.isTexture)) stats.textured++;
      else if (vc && m.vertexColors !== false) stats.vertexColor++;
      else stats.textureless++;
    }
  });
  return stats;
}

export const EXPECTATION_KINDS = new Set([
  'texture', 'vertex-color', 'authored-flat', 'authored-silhouette',
  'runtime-tinted', 'donor-texture', 'quarantined',
]);

/* One candidate verdict. expectation = registry entry or null (unknown).
 * Returns { accept, code, reason, stats }. Never throws on a bad
 * candidate — the loader decides fall-through vs all-candidates-failed. */
export function verdictCandidate(expectation, gltf, label = 'model') {
  const stats = sceneTextureStats(gltf);
  const reject = (code, reason) => ({ accept: false, code, reason, stats });
  const accept = (code, reason) => ({ accept: true, code, reason, stats });
  if (stats.meshes === 0 || stats.materials === 0) {
    return reject('empty-scene', `${label}: candidate has no meshes/materials`);
  }
  const kind = expectation && expectation.kind;
  if (kind === 'quarantined') {
    return reject('quarantined', `${label}: quarantined by material gate, never loads`);
  }
  if (kind === 'authored-flat' || kind === 'authored-silhouette' ||
      kind === 'runtime-tinted') {
    // Explicit registry exemption — but a runtime-tinted template that
    // also carries authored textures must not lose ALL of them silently.
    if (kind === 'runtime-tinted' && (expectation.minTextured || 0) > 0 &&
        stats.textured < expectation.minTextured) {
      return reject('textureless-stale',
        `${label}: runtime-tinted template lost its authored textures ` +
        `(${stats.textured} textured, expected >= ${expectation.minTextured})`);
    }
    return accept(kind, `${label}: ${kind} per registry, textureless is authored`);
  }
  if (kind === 'donor-texture') {
    return accept('donor-texture',
      `${label}: in-file textureless by design, donor textures resolve at ingest`);
  }
  if (kind === 'vertex-color') {
    const min = expectation.minVertexColor || 1;
    if (stats.vertexColor >= min || stats.textured > 0) {
      return accept('vertex-color',
        `${label}: ${stats.vertexColor} vertex-colour, ${stats.textured} textured`);
    }
    return reject('textureless-stale',
      `${label}: vertex-colour model arrived with no colour ` +
      `(${stats.textureless} textureless mesh-materials) — stale/stripped copy`);
  }
  if (kind === 'texture') {
    const min = Math.max(1, expectation.minTextured || 1);
    if (stats.textured >= min) {
      return accept('texture',
        `${label}: ${stats.textured} textured mesh-materials (expected >= ${min})`);
    }
    return reject('textureless-stale',
      `${label}: texture-expected model arrived textureless/partial ` +
      `(${stats.textured} textured, expected >= ${min}; ` +
      `${stats.textureless} textureless) — stale bucket/cache copy rejected`);
  }
  // Unknown expectation: no colour guessing. Textured loads, textureless
  // is rejected and the registry gap is named (CI completeness fails too).
  if (stats.textured > 0 || stats.vertexColor > 0) {
    return accept('unknown-textured',
      `${label}: no registry expectation, candidate carries colour — ` +
      `registry must be regenerated (texture_gate.mjs)`);
  }
  return reject('unknown-textureless',
    `${label}: no registry expectation and candidate is textureless — ` +
    `refusing to guess authored-flat vs stale; regenerate registry`);
}

/* All candidates failed: one loud, labelled error. Loaders must surface
 * this (fight/select error, stage banner, part status), never substitute
 * a white model. */
export function allCandidatesFailed(label, attempts) {
  const lines = attempts.map((a) => `  - ${a.candidate}: ${a.reason}`).join('\n');
  return new TextureGateError(
    `TEXTURE GATE: ${label} — every candidate rejected/failed, ` +
    `refusing to render a textureless model:\n${lines}`,
    { label, attempts });
}
