/* Kai tide effects (owner locked 2026-12-23: Kai gets Noctis).
 * Noctis warp -> tide/current surge; summoned arsenal -> sea-carried weapons.
 * Effect ids are stamped per-move in game/assets/movesets/kai.json (`effects`)
 * and in the mrz move pack; this module is the runtime preset table the FX
 * layer reads. Water material = liquid-library `water` preset values.
 * — Muse Cape */
export const KAI_TIDE_FX = {
  'tide-surge': { // warp-strike: Kai rides the current, never where the strike lands
    kind: 'surge', trail: 'water-ribbon', particles: 240, color: 0x2fb7c9,
    material: { density: 1000, viscosity: 0.001, surfaceTension: 0.072, ior: 1.33, roughness: 0.05 },
  },
  'sea-carried-arsenal': { // Armiger: everything the sea has taken, carried back
    kind: 'orbit-weapons', count: 13, trail: 'foam', color: 0x9fe8f2,
    material: { density: 1000, viscosity: 0.001, surfaceTension: 0.072, ior: 1.33, roughness: 0.08 },
  },
  'sea-carried-weapon': { kind: 'weapon-trail', trail: 'spray', particles: 90, color: 0x54cfe0 },
  'tide-rage': { kind: 'aura-shell', rim: 'fresnel', particles: 900, color: 0x0e6f8e },
  'sea-spray': { kind: 'impact-spray', particles: 40, color: 0xbfeef7 },
};
export function kaiFxForMove(move) {
  return (move?.effects || []).map((id) => ({ id, ...KAI_TIDE_FX[id] })).filter((f) => f.kind);
}
