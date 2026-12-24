// Retsu symbiote ooze — owner 2026-12-24: auto-scan whole topology,
// thin coating over whole model flowing like symbiote/Carnage fluid,
// sweat-like emergence all over, thick drops dripping off.
// Reusable ooze-system preset; NOT baked into model. Collision from
// measured skin shell (90k scanned surface points, KDTree/SDF):
// film projected to thickness off skin, tangential-gravity creep,
// gathered mass detaches on undersides into vertical thick drops.
// — Muse Cape
export const RETSU_SYMBIOTE_PRESET = Object.freeze({
  densityKgM3: 1320, viscosityPaS: 2.4, surfaceTension: 0.68,
  binghamYieldPa: 90, contactAngleAdvDeg: 62, contactAngleRecDeg: 24,
  wettingHysteresis: 0.72, adhesion: 0.52,
  filmThicknessMm: Object.freeze([0.6, 2.2]),
  dropRadiusMm: Object.freeze([5, 11]),
  emergence: 'whole-surface-sweat', coating: 'thin-film-symbiote',
  spawnRegions: Object.freeze(['head','torso','waist','legs','arms']),
  detachNormalYBelow: 0.55, bakedIntoModel: false,
});
export function filmCreepVelocity(normal, { dt = 1/24 } = {}) {
  const g = [0, -9.8, 0];
  const gn = g[0]*normal[0] + g[1]*normal[1] + g[2]*normal[2];
  // tangential gravity only: film flows around the body, never into it
  return g.map((x, i) => (x - normal[i]*gn) * dt * 0.16);
}
export function dropDetaches({ mass = 0, normalY = 1 } = {}) {
  return mass > 0.82 && normalY < RETSU_SYMBIOTE_PRESET.detachNormalYBelow;
}
// — Muse Cape
