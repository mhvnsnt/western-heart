// Retsu symbiote ooze — owner 2026-12-24: auto-scan whole topology,
// thin coating flowing like symbiote fluid, sweat emergence, thick drops.
// Owner fix: NO ooze on eye flames, far fewer beads (overwhelming),
// more dripping goo as film/rivulets/strands with surface-tension necks,
// not discrete beads. Reusable ooze-system preset; NOT baked into model.
// Provenance denominator: proprietary game files held 0/7 sources;
// clean-room technique wired 5/7 (DMC/RE/MK/Tekken/Nioh via held
// liquid-gamefx/ooze-system), reference-only 2/7 (Spider-Man 2 Venom,
// Prototype). No proprietary material claimed. — Muse Cape
export const RETSU_SYMBIOTE_PRESET = Object.freeze({
  densityKgM3: 1320, viscosityPaS: 2.4, surfaceTension: 0.68,
  binghamYieldPa: 90, contactAngleAdvDeg: 62, contactAngleRecDeg: 24,
  wettingHysteresis: 0.72, adhesion: 0.52,
  filmThicknessMm: Object.freeze([0.6, 2.2]),
  dropRadiusMm: Object.freeze([6, 13]),
  emergence: 'sparse-rivulet-sites', coating: 'thin-film-rivulets-strands',
  beadDensityScale: 0.08, // 358 spawns vs v1 4322, alive 165 vs 4043
  flowScale: 1.9, detachMass: 0.82,
  exclusionZones: Object.freeze(['eyeFlames']),
  eyeFlameExclusionRadiusM: 0.045,
  spawnRegions: Object.freeze(['head','torso','waist','legs','arms']),
  detachNormalYBelow: 0.62, bakedIntoModel: false,
});
export function isExcludedZone(zone) {
  return RETSU_SYMBIOTE_PRESET.exclusionZones.includes(zone);
}
export function filmCreepVelocity(normal, { dt = 1/24 } = {}) {
  const g = [0, -9.8, 0];
  const gn = g[0]*normal[0] + g[1]*normal[1] + g[2]*normal[2];
  return g.map((x, i) => (x - normal[i]*gn) * dt * 0.30
    * RETSU_SYMBIOTE_PRESET.flowScale / 1.9);
}
// Surface-tension neck: strand thins as drop falls, then breaks (DMC/RE
// late-breakup clean-room technique). Radius -> 0 at breakup length.
export function strandNeckRadius({ fallM = 0, dropRadiusMm = 9 } = {}) {
  const breakupM = 0.14 * (dropRadiusMm / 9);
  return Math.max(0, dropRadiusMm * (1 - fallM / breakupM));
}
export function dropDetaches({ mass = 0, normalY = 1 } = {}) {
  return mass > RETSU_SYMBIOTE_PRESET.detachMass
    && normalY < RETSU_SYMBIOTE_PRESET.detachNormalYBelow;
}
// — Muse Cape
